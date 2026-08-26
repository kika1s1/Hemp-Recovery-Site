import { and, desc, eq, sql, count } from 'drizzle-orm';
import { db, preordersTable, ordersTable, orderItemsTable } from '@workspace/db';
import type { InsertPreorder, InsertOrder, InsertOrderItem } from '@workspace/db';

export class Storage {
  async createOrder(data: InsertOrder, items: Omit<InsertOrderItem, 'orderId'>[]) {
    return db.transaction(async (tx) => {
      const [order] = await tx.insert(ordersTable).values(data).returning();
      await tx.insert(orderItemsTable).values(items.map((item) => ({ ...item, orderId: data.id })));
      return order;
    });
  }

  async getOrderBySessionId(sessionId: string) {
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.stripeSessionId, sessionId));
    if (!order) return null;
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return { ...order, items };
  }

  async getOrderForTracking(orderNumber: string, customerEmail: string) {
    const [order] = await db
      .select()
      .from(ordersTable)
      .where(and(eq(ordersTable.orderNumber, orderNumber.toUpperCase()), eq(ordersTable.customerEmail, customerEmail.toLowerCase())));
    if (!order) return null;
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return { ...order, items };
  }

  async markOrderPaid(sessionId: string, paymentIntentId: string) {
    const [order] = await db
      .update(ordersTable)
      .set({ paid: true, status: 'processing', stripePaymentIntentId: paymentIntentId, updatedAt: new Date() })
      .where(eq(ordersTable.stripeSessionId, sessionId))
      .returning();
    return order;
  }

  async updateOrderFulfillment(orderId: string, values: {
    status: string;
    carrier?: string | null;
    trackingNumber?: string | null;
    trackingUrl?: string | null;
    estimatedDelivery?: Date | null;
  }) {
    const now = new Date();
    const [order] = await db
      .update(ordersTable)
      .set({
        ...values,
        shippedAt: ['shipped', 'in_transit', 'delivered'].includes(values.status) ? now : undefined,
        deliveredAt: values.status === 'delivered' ? now : undefined,
        updatedAt: now,
      })
      .where(and(eq(ordersTable.id, orderId), eq(ordersTable.paid, true)))
      .returning();
    return order;
  }

  async listOrders(limit = 100) {
    const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(limit);
    if (!orders.length) return [];
    const rows = await db.execute(sql`
      SELECT order_id, json_agg(json_build_object(
        'productSlug', product_slug,
        'productName', product_name,
        'quantity', quantity,
        'unitPrice', unit_price
      ) ORDER BY id) AS items
      FROM order_items
      WHERE order_id IN (${sql.join(orders.map((order) => sql`${order.id}`), sql`, `)})
      GROUP BY order_id
    `);
    const itemsByOrder = new Map(rows.rows.map((row: any) => [row.order_id, row.items]));
    return orders.map((order) => ({ ...order, items: itemsByOrder.get(order.id) ?? [] }));
  }

  async getAdminAnalytics() {
    const [summary, daily, products, statuses] = await Promise.all([
      db.execute(sql`
        SELECT
          COALESCE(SUM(total_amount) FILTER (WHERE paid = true), 0)::int AS revenue,
          COUNT(*) FILTER (WHERE paid = true)::int AS orders,
          COALESCE(AVG(total_amount) FILTER (WHERE paid = true), 0)::int AS average_order_value,
          COUNT(*) FILTER (WHERE paid = true AND status IN ('processing', 'packed'))::int AS awaiting_shipment,
          COUNT(*) FILTER (WHERE paid = true AND status IN ('shipped', 'in_transit'))::int AS active_shipments
        FROM orders
      `),
      db.execute(sql`
        WITH days AS (
          SELECT generate_series(CURRENT_DATE - INTERVAL '13 days', CURRENT_DATE, INTERVAL '1 day')::date AS day
        )
        SELECT to_char(days.day, 'Mon DD') AS date,
          COALESCE(SUM(orders.total_amount) FILTER (WHERE orders.paid = true), 0)::int AS revenue,
          COUNT(orders.id) FILTER (WHERE orders.paid = true)::int AS orders
        FROM days
        LEFT JOIN orders ON orders.created_at::date = days.day
        GROUP BY days.day ORDER BY days.day
      `),
      db.execute(sql`
        SELECT oi.product_name AS name,
          COALESCE(SUM(oi.quantity) FILTER (WHERE o.paid = true), 0)::int AS units,
          COALESCE(SUM(oi.quantity * oi.unit_price) FILTER (WHERE o.paid = true), 0)::int AS revenue
        FROM order_items oi JOIN orders o ON o.id = oi.order_id
        GROUP BY oi.product_name ORDER BY revenue DESC
      `),
      db.execute(sql`
        SELECT status, COUNT(*)::int AS count FROM orders WHERE paid = true GROUP BY status ORDER BY count DESC
      `),
    ]);

    return {
      summary: summary.rows[0] ?? { revenue: 0, orders: 0, average_order_value: 0, awaiting_shipment: 0, active_shipments: 0 },
      daily: daily.rows,
      products: products.rows,
      statuses: statuses.rows,
    };
  }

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
