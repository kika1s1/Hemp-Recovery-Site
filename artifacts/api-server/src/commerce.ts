import { FREE_SHIPPING_QUANTITY, PRODUCT_CATALOG, SHIPPING_FEE_CENTS } from './catalog';

export type CartInput = { productSlug?: string; quantity?: number };
export type NormalizedCartItem = { productSlug: string; productName: string; unitPrice: number; quantity: number };

export function normalizeCart(items: CartInput[]): NormalizedCartItem[] {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Your cart is empty.');
  const normalized = items.map((item) => {
    const product = item.productSlug ? PRODUCT_CATALOG[item.productSlug as keyof typeof PRODUCT_CATALOG] : undefined;
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      throw new Error('Your cart contains an invalid product or quantity.');
    }
    return { productSlug: item.productSlug!, productName: product.name, unitPrice: product.price, quantity };
  });
  const totalQuantity = normalized.reduce((sum, item) => sum + item.quantity, 0);
  if (totalQuantity > 50) throw new Error('Orders are limited to 50 items.');
  return normalized;
}

export function calculateOrderTotals(items: NormalizedCartItem[]) {
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee = quantity >= FREE_SHIPPING_QUANTITY ? 0 : SHIPPING_FEE_CENTS;
  return { quantity, subtotal, shippingFee, totalAmount: subtotal + shippingFee };
}
