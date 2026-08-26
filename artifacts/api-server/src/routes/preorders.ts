import { Router, type IRouter } from 'express';
import { storage } from '../storage';
import { getUncachableStripeClient } from '../stripeClient';
import { randomUUID } from 'crypto';

const router: IRouter = Router();

const PRODUCT_PRICES_CENTS: Record<string, number> = {
  'recovery-pro':  3999, // $39.99
  'swing-oil':     3999, // $39.99
  'after-the-sun': 3999, // $39.99
  'hands-feet':    3999, // $39.99
};
const DEFAULT_PRICE_CENTS = 3999;
const SHIPPING_FEE_CENTS = 500;   // $5.00
const FREE_SHIPPING_QTY = 5;      // 5+ items = free shipping

// GET /api/preorders/count — public, shows progress toward 100
router.get('/preorders/count', async (_req, res) => {
  try {
    const total = await storage.getPreorderCount();
    const byProduct = await storage.getPreorderCountByProduct();
    return res.json({ total, goal: 100, byProduct });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch preorder count' });
  }
});

// POST /api/preorders/checkout — create Stripe checkout session
router.post('/preorders/checkout', async (req, res) => {
  try {
    const { productSlug, productName, quantity, customerName, shippingAddress, shippingCity, shippingState, shippingZip, customerEmail } = req.body;

    if (!productSlug || !productName || !quantity || !customerName || !shippingAddress || !shippingCity || !shippingState || !shippingZip) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const qty = Number(quantity);
    if (isNaN(qty) || qty < 1 || qty > 50) {
      return res.status(400).json({ error: 'Invalid quantity' });
    }

    const unitPriceCents = PRODUCT_PRICES_CENTS[productSlug] ?? DEFAULT_PRICE_CENTS;
    const shipping = qty >= FREE_SHIPPING_QTY ? 0 : SHIPPING_FEE_CENTS;
    const subtotal = unitPriceCents * qty;
    const total = subtotal + shipping;

    const stripe = await getUncachableStripeClient();

    const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;

    const lineItems: any[] = [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${productName} (Pre-Order)`,
            description: `6000mg Cannabinoids — Natural Hemp Topicals. Ships once we reach 100 pre-orders!`,
          },
          unit_amount: unitPriceCents,
        },
        quantity: qty,
      },
    ];

    if (shipping > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: { name: 'Shipping' },
          unit_amount: shipping,
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      customer_email: customerEmail || undefined,
      success_url: `${baseUrl}/preorder/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/products`,
      metadata: {
        productSlug,
        productName,
        quantity: String(qty),
        customerName,
        shippingAddress,
        shippingCity,
        shippingState,
        shippingZip,
        shippingFee: String(shipping),
        totalAmount: String(total),
      },
    });

    // Save pending preorder
    await storage.createPreorder({
      id: randomUUID(),
      stripeSessionId: session.id,
      customerEmail: customerEmail || '',
      customerName,
      shippingAddress,
      shippingCity,
      shippingState,
      shippingZip,
      productSlug,
      productName,
      quantity: qty,
      unitPrice: unitPriceCents,
      shippingFee: shipping,
      totalAmount: total,
      status: 'pending',
      paid: false,
    });

    return res.json({ url: session.url });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to create checkout session' });
  }
});

// GET /api/preorders/success?session_id= — confirm order after Stripe redirect
router.get('/preorders/success', async (req, res) => {
  try {
    const { session_id } = req.query;
    if (!session_id || typeof session_id !== 'string') {
      return res.status(400).json({ error: 'Missing session_id' });
    }

    const stripe = await getUncachableStripeClient();
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status === 'paid') {
      const existing = await storage.getPreorderBySessionId(session_id);
      if (existing && !existing.paid) {
        await storage.markPreorderPaid(session_id, session.payment_intent as string);
      }
      const preorder = await storage.getPreorderBySessionId(session_id);
      return res.json({ success: true, preorder });
    }

    return res.json({ success: false, status: session.payment_status });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to verify session' });
  }
});

export default router;
