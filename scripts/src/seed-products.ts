import { getUncachableStripeClient } from './stripeClient.js';

const PRODUCTS = [
  {
    name: 'Recovery Pro',
    slug: 'recovery-pro',
    description: 'Premium topical formula designed to support your active lifestyle. Made with a powerful blend of cannabinoids and Blue Dream terpenes to help soothe and restore. Pump release — 50 pumps, 125mg per pump.',
    price: 5999,
  },
  {
    name: 'Swing Oil Roll On',
    slug: 'swing-oil',
    description: 'Premium topical formula for golfers, baseball players, and athletes. Targeted roll-on application delivers precise, mess-free relief exactly where you need it most. Lemon Haze terpenes. 50 rolls, 125mg per roll.',
    price: 5999,
  },
  {
    name: 'After The Sun Spray On with Aloe',
    slug: 'after-the-sun',
    description: 'Soothing formula designed to hydrate and refresh sun-exposed skin. Made with a powerful blend of cannabinoids, Lemon Haze terpenes, and aloe to support skin recovery and comfort. 50 sprays, 125mg per spray.',
    price: 5999,
  },
  {
    name: 'Hands & Feet with Magnesium',
    slug: 'hands-feet',
    description: 'Nourishing topical formula designed to soothe, hydrate, and refresh hard-working hands and feet. Infused with cannabinoids, Magnesium Chloride, and Lemon Haze terpenes. Pump release — 50 pumps, 125mg per pump.',
    price: 5999,
  },
];

async function seedProducts() {
  try {
    const stripe = await getUncachableStripeClient();
    console.log('Creating Natural Hemp Topicals products in Stripe...\n');

    for (const product of PRODUCTS) {
      const existing = await stripe.products.search({
        query: `name:'${product.name}' AND active:'true'`,
      });

      if (existing.data.length > 0) {
        console.log(`[SKIP] ${product.name} already exists (${existing.data[0].id})`);
        const prices = await stripe.prices.list({ product: existing.data[0].id, active: true });
        if (prices.data.length > 0) {
          console.log(`       Price: $${(prices.data[0].unit_amount! / 100).toFixed(2)} (${prices.data[0].id})\n`);
        }
        continue;
      }

      const stripeProduct = await stripe.products.create({
        name: product.name,
        description: product.description,
        metadata: {
          slug: product.slug,
          cannabinoids: '6000mg',
          license: 'NYS OCM-C-123456',
        },
      });

      const price = await stripe.prices.create({
        product: stripeProduct.id,
        unit_amount: product.price,
        currency: 'usd',
      });

      console.log(`[OK] Created: ${product.name}`);
      console.log(`     Product ID: ${stripeProduct.id}`);
      console.log(`     Price ID:   ${price.id}`);
      console.log(`     Price:      $${(price.unit_amount! / 100).toFixed(2)}\n`);
    }

    console.log('All products seeded successfully!');
  } catch (error: any) {
    console.error('Error seeding products:', error.message);
    process.exit(1);
  }
}

seedProducts();
