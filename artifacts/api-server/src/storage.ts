import { eq, sql, count } from 'drizzle-orm';
import { db, preordersTable } from '@workspace/db';
import type { InsertPreorder } from '@workspace/db';

export class Storage {
  async getProduct(productId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.products WHERE id = ${productId}`
    );
    return result.rows[0] || null;
  }

  async listProductsWithPrices() {
    const result = await db.execute(
      sql`
        WITH paginated_products AS (
          SELECT id, name, description, metadata, active, images
          FROM stripe.products
          WHERE active = true
          ORDER BY name
        )
        SELECT
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.active as product_active,
          p.metadata as product_metadata,
          p.images as product_images,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.active as price_active,
          pr.metadata as price_metadata
        FROM paginated_products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        ORDER BY p.name, pr.unit_amount
      `
    );
    return result.rows;
  }

  async getPrice(priceId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.prices WHERE id = ${priceId}`
    );
    return result.rows[0] || null;
  }

  async createPreorder(data: InsertPreorder) {
    const [preorder] = await db.insert(preordersTable).values(data).returning();
    return preorder;
  }

  async getPreorderBySessionId(sessionId: string) {
    const [preorder] = await db
      .select()
      .from(preordersTable)
      .where(eq(preordersTable.stripeSessionId, sessionId));
    return preorder || null;
  }

  async markPreorderPaid(sessionId: string, paymentIntentId: string) {
    const [preorder] = await db
      .update(preordersTable)
      .set({ paid: true, status: 'paid', stripePaymentIntentId: paymentIntentId, updatedAt: new Date() })
      .where(eq(preordersTable.stripeSessionId, sessionId))
      .returning();
    return preorder;
  }

  async getPreorderCount() {
    const result = await db
      .select({ count: count() })
      .from(preordersTable)
      .where(eq(preordersTable.paid, true));
    return result[0]?.count ?? 0;
  }

  async getPreorderCountByProduct() {
    const result = await db.execute(
      sql`SELECT product_slug, product_name, COUNT(*) as count FROM preorders WHERE paid = true GROUP BY product_slug, product_name ORDER BY count DESC`
    );
    return result.rows;
  }
}

export const storage = new Storage();
