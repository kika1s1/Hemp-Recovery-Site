import { Router, type IRouter } from 'express';
import { getUncachableStripeClient } from '../stripeClient';

const router: IRouter = Router();

const PRODUCTS = [
  {
    name: 'Recovery Pro',
    slug: 'recovery-pro',
    description: 'Premium topical formula designed to support your active lifestyle. Made with a powerful blend of cannabinoids and Blue Dream terpenes. Pump release — 50 pumps, 125mg per pump.',
    price: 5999,
  },
  {
    name: 'Swing Oil Roll On',
    slug: 'swing-oil',
    description: 'Premium topical formula for golfers, baseball players, and athletes. Targeted roll-on application. Lemon Haze terpenes. 50 rolls, 125mg per roll.',
    price: 5999,
  },
  {
    name: 'After The Sun Spray On with Aloe',
    slug: 'after-the-sun',
    description: 'Soothing formula to hydrate and refresh sun-exposed skin. Cannabinoids, Lemon Haze terpenes, and aloe. 50 sprays, 125mg per spray.',
    price: 5999,
  },
  {
    name: 'Hands & Feet with Magnesium',
    slug: 'hands-feet',
    description: 'Nourishing topical formula for hard-working hands and feet. Cannabinoids, Magnesium Chloride, and Lemon Haze terpenes. Pump release — 50 pumps, 125mg per pump.',
    price: 5999,
  },
];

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

    res.json({ success: true, results });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
