import { getStripeSync, getStripeWebhookSecret, getUncachableStripeClient } from './stripeClient';
import { storage } from './storage';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }
    const stripe = await getUncachableStripeClient();
    const webhookSecret = await getStripeWebhookSecret();
    const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);

    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const session = event.data.object;
      if (session.payment_status === 'paid') {
        const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? '';
        const order = await storage.getOrderBySessionId(session.id);
        if (order && !order.paid) await storage.markOrderPaid(session.id, paymentIntentId);
        const preorder = await storage.getPreorderBySessionId(session.id);
        if (preorder && !preorder.paid) await storage.markPreorderPaid(session.id, paymentIntentId);
      }
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature);
  }
}
