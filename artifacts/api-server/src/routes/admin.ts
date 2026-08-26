import { Router, type IRouter } from 'express';
import { getUncachableStripeClient } from '../stripeClient';
import { adminCookie, createAdminSession, isAdminSession, requireSuperAdmin, validateAdminCredentials } from '../adminAuth';
import { storage } from '../storage';
import { createTrackingUrl, validateFulfillment } from '../fulfillment';

const router: IRouter = Router();

const PRODUCTS = [
  {
    name: 'Recovery Pro',
    slug: 'recovery-pro',
    description: 'Premium topical formula designed to support your active lifestyle. Made with a powerful blend of cannabinoids and Blue Dream terpenes. Pump release — 50 pumps, 125mg per pump.',
    price: 3999,
  },
  {
    name: 'Swing Oil Roll On',
    slug: 'swing-oil',
    description: 'Premium topical formula for golfers, baseball players, and athletes. Targeted roll-on application. Lemon Haze terpenes. 50 rolls, 125mg per roll.',
    price: 3999,
  },
  {
    name: 'After The Sun Spray On with Aloe',
    slug: 'after-the-sun',
    description: 'Soothing formula to hydrate and refresh sun-exposed skin. Cannabinoids, Lemon Haze terpenes, and aloe. 50 sprays, 125mg per spray.',
    price: 3999,
  },
  {
    name: 'Hands & Feet with Magnesium',
    slug: 'hands-feet',
    description: 'Nourishing topical formula for hard-working hands and feet. Cannabinoids, Magnesium Chloride, and Lemon Haze terpenes. Pump release — 50 pumps, 125mg per pump.',
    price: 3999,
  },
];

const attempts = new Map<string, { count: number; resetAt: number }>();

router.get('/admin/session', (req, res) => {
  return res.json({ authenticated: isAdminSession(req.cookies?.[adminCookie.name]) });
});

router.post('/admin/login', (req, res) => {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const attempt = attempts.get(key);
  if (attempt && attempt.resetAt > now && attempt.count >= 5) {
    return res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes and try again.' });
  }
  const email = typeof req.body.email === 'string' ? req.body.email : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!validateAdminCredentials(email, password)) {
    attempts.set(key, { count: attempt && attempt.resetAt > now ? attempt.count + 1 : 1, resetAt: now + 15 * 60 * 1000 });
    return res.status(401).json({ error: 'Invalid super admin credentials.' });
  }
  attempts.delete(key);
  res.cookie(adminCookie.name, createAdminSession(email), adminCookie.options);
  return res.json({ authenticated: true });
});

router.post('/admin/logout', (_req, res) => {
  res.clearCookie(adminCookie.name, { path: '/' });
  return res.json({ authenticated: false });
});

router.use(requireSuperAdmin);

router.get('/admin/dashboard', async (_req, res) => {
  try {
    const [analytics, orders] = await Promise.all([storage.getAdminAnalytics(), storage.listOrders(12)]);
    return res.json({ ...analytics, recentOrders: orders });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Unable to load dashboard.' });
  }
});

router.get('/admin/orders', async (_req, res) => {
  try {
    return res.json({ orders: await storage.listOrders() });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Unable to load orders.' });
  }
});

router.patch('/admin/orders/:orderId/fulfillment', async (req, res) => {
  const status = typeof req.body.status === 'string' ? req.body.status : '';
  const carrier = typeof req.body.carrier === 'string' ? req.body.carrier.trim() : '';
  const trackingNumber = typeof req.body.trackingNumber === 'string' ? req.body.trackingNumber.trim() : '';
  const validationError = validateFulfillment(status, carrier, trackingNumber);
  if (validationError) return res.status(400).json({ error: validationError });
  const trackingUrl = createTrackingUrl(carrier, trackingNumber, req.body.trackingUrl);
  const estimatedDelivery = req.body.estimatedDelivery ? new Date(req.body.estimatedDelivery) : null;
  if (estimatedDelivery && Number.isNaN(estimatedDelivery.getTime())) return res.status(400).json({ error: 'Invalid estimated delivery date.' });
  try {
    const order = await storage.updateOrderFulfillment(req.params.orderId, {
      status,
      carrier: carrier || null,
      trackingNumber: trackingNumber || null,
      trackingUrl,
      estimatedDelivery,
    });
    if (!order) return res.status(404).json({ error: 'Paid order not found. Unpaid orders cannot be fulfilled.' });
    return res.json({ order });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Unable to update shipment.' });
  }
});

// POST /api/admin/seed-products — seeds Stripe products (dev only)
router.post('/admin/seed-products', async (_req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Not available in production' });
  }

  try {
    const stripe = await getUncachableStripeClient();
    const results = [];

    for (const product of PRODUCTS) {
      const existing = await stripe.products.search({
        query: `name:'${product.name}' AND active:'true'`,
      });

      if (existing.data.length > 0) {
        const prices = await stripe.prices.list({ product: existing.data[0].id, active: true });
        results.push({
          action: 'skipped',
          name: product.name,
          productId: existing.data[0].id,
          priceId: prices.data[0]?.id,
        });
        continue;
      }

      const stripeProduct = await stripe.products.create({
        name: product.name,
        description: product.description,
        metadata: { slug: product.slug, cannabinoids: '6000mg', license: 'NYS OCM-C-123456' },
      });

      const price = await stripe.prices.create({
        product: stripeProduct.id,
        unit_amount: product.price,
        currency: 'usd',
      });

      results.push({
        action: 'created',
        name: product.name,
        productId: stripeProduct.id,
        priceId: price.id,
        price: `$${(price.unit_amount! / 100).toFixed(2)}`,
      });
    }

    return res.json({ success: true, results });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
