import { randomBytes, randomUUID } from 'node:crypto';
import { Router, type IRouter, type Request } from 'express';
import type Stripe from 'stripe';
import { getStripeStatus, getUncachableStripeClient } from '../stripeClient';
import { storage } from '../storage';
import { calculateOrderTotals, normalizeCart, type CartInput } from '../commerce';
import { createOrderAccessSession, orderAccessCookie, readOrderAccessSession } from '../orderAccessAuth';

const router: IRouter = Router();
const orderLoginAttempts = new Map<string, { count: number; resetAt: number }>();
const ORDER_LOGIN_LIMIT = 8;
const ORDER_LOGIN_WINDOW_MS = 15 * 60 * 1000;

function getActiveLoginAttempt(key: string, now: number) {
  const attempt = orderLoginAttempts.get(key);
  if (attempt && attempt.resetAt <= now) {
    orderLoginAttempts.delete(key);
    return undefined;
  }
  return attempt;
}

function publicBaseUrl(req: Request) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, '');
  const forwardedHost = req.headers['x-forwarded-host'];
  const host = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.get('host');
  const protocol = req.headers['x-forwarded-proto'] || req.protocol;
  return `${protocol}://${host}`;
}

router.get('/stripe/config', async (_req, res) => {
  return res.json(await getStripeStatus());
});

router.post('/orders/checkout', async (req, res) => {
  try {
    const { items, customerName, customerEmail, customerPhone, shippingAddress, shippingAddress2, shippingCity, shippingState, shippingZip } = req.body as {
      items?: CartInput[];
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      shippingAddress?: string;
      shippingAddress2?: string;
      shippingCity?: string;
      shippingState?: string;
      shippingZip?: string;
    };

    if (!Array.isArray(items) || items.length === 0 || !customerName?.trim() || !customerEmail?.trim() || !shippingAddress?.trim() || !shippingCity?.trim() || !shippingState?.trim() || !shippingZip?.trim()) {
      return res.status(400).json({ error: 'Cart, contact details, and shipping address are required.' });
    }

    const normalizedItems = normalizeCart(items);
    const { subtotal, shippingFee, totalAmount } = calculateOrderTotals(normalizedItems);
    const orderId = randomUUID();
    const orderNumber = `NHT-${new Date().getFullYear()}-${randomBytes(5).toString('hex').toUpperCase()}`;
    const stripe = await getUncachableStripeClient();
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = normalizedItems.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.productName, metadata: { slug: item.productSlug } },
        unit_amount: item.unitPrice,
      },
      quantity: item.quantity,
    }));
    if (shippingFee) {
      lineItems.push({
        price_data: { currency: 'usd', product_data: { name: 'Standard shipping', metadata: { slug: 'shipping' } }, unit_amount: shippingFee },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: lineItems,
      customer_email: customerEmail.toLowerCase().trim(),
      client_reference_id: orderId,
      success_url: `${publicBaseUrl(req)}/orders/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${publicBaseUrl(req)}/checkout`,
      metadata: { orderId, orderNumber },
      payment_intent_data: { metadata: { orderId, orderNumber } },
    });

    await storage.createOrder({
      id: orderId,
      orderNumber,
      stripeSessionId: session.id,
      customerName: customerName.trim(),
      customerEmail: customerEmail.toLowerCase().trim(),
      customerPhone: customerPhone?.trim() || null,
      shippingAddress: shippingAddress.trim(),
      shippingAddress2: shippingAddress2?.trim() || null,
      shippingCity: shippingCity.trim(),
      shippingState: shippingState.trim().toUpperCase(),
      shippingZip: shippingZip.trim(),
      subtotal,
      shippingFee,
      totalAmount,
      status: 'pending',
      paid: false,
      stripePaymentIntentId: null,
      carrier: null,
      trackingNumber: null,
      trackingUrl: null,
      estimatedDelivery: null,
      shippedAt: null,
      deliveredAt: null,
    }, normalizedItems);

    return res.json({ url: session.url, orderNumber });
  } catch (error: any) {
    const message = error?.message || 'Unable to start checkout.';
    const clientError = message.includes('cart') || message.includes('limited to 50');
    return res.status(clientError ? 400 : 500).json({ error: message });
  }
});

router.get('/orders/success', async (req, res) => {
  try {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id : '';
    if (!sessionId) return res.status(400).json({ error: 'Missing checkout session.' });
    const stripe = await getUncachableStripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') return res.json({ success: false, status: session.payment_status });
    const existing = await storage.getOrderBySessionId(sessionId);
    if (existing && !existing.paid) await storage.markOrderPaid(sessionId, String(session.payment_intent ?? ''));
    return res.json({ success: true, order: await storage.getOrderBySessionId(sessionId) });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Unable to verify checkout.' });
  }
});

router.get('/orders/session', (req, res) => {
  const session = readOrderAccessSession(req.cookies?.[orderAccessCookie.name]);
  return res.json({ authenticated: Boolean(session), orderNumber: session?.orderNumber ?? null });
});

router.post('/orders/login', async (req, res) => {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const attempt = getActiveLoginAttempt(key, now);
  if (attempt && attempt.count >= ORDER_LOGIN_LIMIT) {
    res.set('Retry-After', String(Math.ceil((attempt.resetAt - now) / 1000)));
    return res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes and try again.' });
  }
  const orderNumber = typeof req.body.orderNumber === 'string' ? req.body.orderNumber.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
  if (!orderNumber || !email) return res.status(400).json({ error: 'Order number and email are required.' });
  try {
    const order = await storage.getOrderForTracking(orderNumber, email);
    if (!order) {
      orderLoginAttempts.set(key, {
        count: (attempt?.count ?? 0) + 1,
        resetAt: attempt?.resetAt ?? now + ORDER_LOGIN_WINDOW_MS,
      });
      return res.status(401).json({ error: 'The order number and email did not match our records.' });
    }
    orderLoginAttempts.delete(key);
    res.cookie(orderAccessCookie.name, createOrderAccessSession(order.orderNumber, order.customerEmail), orderAccessCookie.options);
    return res.json({ authenticated: true });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Unable to start order session.' });
  }
});

router.post('/orders/logout', (_req, res) => {
  res.clearCookie(orderAccessCookie.name, { path: '/' });
  return res.json({ authenticated: false });
});

router.get('/orders/track', async (req, res) => {
  const session = readOrderAccessSession(req.cookies?.[orderAccessCookie.name]);
  if (!session) return res.status(401).json({ error: 'Please log in to track your order.' });
  const order = await storage.getOrderForTracking(session.orderNumber, session.email);
  if (!order) {
    res.clearCookie(orderAccessCookie.name, { path: '/' });
    return res.status(404).json({ error: 'This order is no longer available.' });
  }
  return res.json({ order });
});

export default router;
