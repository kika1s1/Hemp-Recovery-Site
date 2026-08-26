import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { createAdminSession, isAdminSession, validateAdminCredentials } from './adminAuth';
import { createOrderAccessSession, readOrderAccessSession } from './orderAccessAuth';
import { calculateOrderTotals, normalizeCart } from './commerce';
import { createTrackingUrl, validateFulfillment } from './fulfillment';
import { getStripeStatus } from './stripeClient';

describe('server-authoritative commerce totals', () => {
  test('charges standard shipping below five items', () => {
    const items = normalizeCart([{ productSlug: 'recovery-pro', quantity: 1 }]);
    assert.deepEqual(calculateOrderTotals(items), { quantity: 1, subtotal: 3999, shippingFee: 500, totalAmount: 4499 });
  });

  test('unlocks free shipping at five total items', () => {
    const items = normalizeCart([
      { productSlug: 'recovery-pro', quantity: 2 },
      { productSlug: 'swing-oil', quantity: 3 },
    ]);
    assert.deepEqual(calculateOrderTotals(items), { quantity: 5, subtotal: 19995, shippingFee: 0, totalAmount: 19995 });
  });

  test('rejects unknown products, invalid quantities, and oversized orders', () => {
    assert.throws(() => normalizeCart([{ productSlug: 'fake-product', quantity: 1 }]), /invalid product/);
    assert.throws(() => normalizeCart([{ productSlug: 'recovery-pro', quantity: 0 }]), /invalid product/);
    assert.throws(() => normalizeCart([{ productSlug: 'recovery-pro', quantity: 26 }, { productSlug: 'swing-oil', quantity: 25 }]), /limited to 50/);
  });
});

describe('mandatory shipment tracking', () => {
  test('requires carrier and tracking for every dispatched state', () => {
    for (const status of ['shipped', 'in_transit', 'delivered']) {
      assert.match(validateFulfillment(status, '', '') ?? '', /mandatory/);
      assert.equal(validateFulfillment(status, 'UPS', '1Z999'), null);
    }
  });

  test('builds encoded official carrier tracking links', () => {
    assert.equal(createTrackingUrl('UPS', '1Z 999'), 'https://www.ups.com/track?tracknum=1Z%20999');
    assert.equal(createTrackingUrl('Other', 'ABC', 'https://carrier.example/ABC'), 'https://carrier.example/ABC');
  });
});

describe('super-admin session protection', () => {
  test('validates credentials, signs sessions, and rejects tampering', () => {
    assert.equal(validateAdminCredentials('admin@naturalhemp.com', 'Admin123!'), true);
    assert.equal(validateAdminCredentials('admin@naturalhemp.com', 'wrong'), false);
    const session = createAdminSession('admin@naturalhemp.com');
    assert.equal(isAdminSession(session), true);
    assert.equal(isAdminSession(`${session}tampered`), false);
  });
});

describe('customer order session protection', () => {
  test('normalizes order credentials, validates sessions, and rejects tampering', () => {
    process.env.CUSTOMER_SESSION_SECRET = 'test-customer-session-secret-that-is-long';
    const session = createOrderAccessSession(' nht-2026-abc123 ', ' Customer@Example.com ');
    assert.deepEqual(readOrderAccessSession(session), {
      orderNumber: 'NHT-2026-ABC123',
      email: 'customer@example.com',
      exp: readOrderAccessSession(session)?.exp,
    });
    assert.equal(readOrderAccessSession(`${session}tampered`), null);
    assert.equal(readOrderAccessSession(`${session}.unexpected`), null);
    delete process.env.CUSTOMER_SESSION_SECRET;
  });
});

describe('Stripe demo configuration', () => {
  const originalKey = process.env.STRIPE_SECRET_KEY;
  const originalConnector = process.env.REPLIT_CONNECTORS_HOSTNAME;
  before(() => { delete process.env.REPLIT_CONNECTORS_HOSTNAME; });
  after(() => {
    if (originalKey === undefined) delete process.env.STRIPE_SECRET_KEY; else process.env.STRIPE_SECRET_KEY = originalKey;
    if (originalConnector === undefined) delete process.env.REPLIT_CONNECTORS_HOSTNAME; else process.env.REPLIT_CONNECTORS_HOSTNAME = originalConnector;
  });

  test('reports test keys as configured demo mode without exposing the key', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_demo_placeholder';
    const status = await getStripeStatus();
    assert.deepEqual(status, { configured: true, mode: 'test', source: 'environment' });
    assert.equal(JSON.stringify(status).includes('placeholder'), false);
  });

  test('rejects malformed secret keys', async () => {
    process.env.STRIPE_SECRET_KEY = 'not-a-stripe-key';
    assert.deepEqual(await getStripeStatus(), { configured: false, mode: null, source: null });
  });

  test('rejects example placeholder keys', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_REPLACE_WITH_YOUR_TEST_SECRET_KEY';
    assert.deepEqual(await getStripeStatus(), { configured: false, mode: null, source: null });
  });
});
