import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/data/products";

export interface CartItem {
  productSlug: string;
  productName: string;
  price: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productSlug: string, quantity: number) => void;
  removeItem: (productSlug: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "natural-hemp-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(items)), [items]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    addItem(product, quantity = 1) {
      setItems((current) => {
        const existing = current.find((item) => item.productSlug === product.slug);
        if (existing) return current.map((item) => item.productSlug === product.slug ? { ...item, quantity: Math.min(50, item.quantity + quantity) } : item);
        return [...current, { productSlug: product.slug, productName: product.name, price: product.price, quantity }];
      });
    },
    updateQuantity(productSlug, quantity) {
      if (quantity <= 0) return setItems((current) => current.filter((item) => item.productSlug !== productSlug));
      setItems((current) => current.map((item) => item.productSlug === productSlug ? { ...item, quantity: Math.min(50, quantity) } : item));
    },
    removeItem(productSlug) {
      setItems((current) => current.filter((item) => item.productSlug !== productSlug));
    },
    clearCart() { setItems([]); },
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
