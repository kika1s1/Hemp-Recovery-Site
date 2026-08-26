import { Link } from "wouter";
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { PRODUCT_IMAGES } from "@/lib/product-images";

export default function Cart() {
  const { items, itemCount, subtotal, updateQuantity, removeItem } = useCart();
  const shipping = itemCount >= 5 ? 0 : 5;

  return (
    <div className="min-h-screen bg-background pt-24 sm:pt-28 pb-14 sm:pb-20">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mb-8 sm:mb-10">
          <p className="text-secondary text-sm font-bold uppercase tracking-[0.2em] mb-2">Your bag</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight">Shopping cart</h1>
          <p className="text-muted-foreground mt-2">{itemCount} {itemCount === 1 ? "item" : "items"} selected</p>
        </div>

        {!items.length ? (
          <div className="bg-white border border-border rounded-2xl px-5 py-10 sm:p-12 text-center max-w-xl mx-auto shadow-sm">
            <ShoppingBag className="mx-auto text-primary/30 mb-4" size={48} />
            <h2 className="font-serif text-xl sm:text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-sm sm:text-base text-muted-foreground mb-6 max-w-sm mx-auto">Explore our targeted, plant-based recovery collection.</p>
            <Link href="/products" className="inline-flex w-full sm:w-auto justify-center bg-primary text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-primary/90">Shop the collection</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_380px] gap-8 lg:gap-12 items-start">
            <div className="space-y-4">
              {items.map((item) => (
                <article key={item.productSlug} className="bg-white border border-border rounded-2xl p-4 sm:p-6 flex gap-3 sm:gap-6">
                  <Link href={`/products/${item.productSlug}`} className="w-20 h-20 sm:w-32 sm:h-32 rounded-xl bg-background p-2 shrink-0">
                    <img src={PRODUCT_IMAGES[item.productSlug]} alt={item.productName} className="w-full h-full object-contain" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-3">
                      <div>
                        <Link href={`/products/${item.productSlug}`} className="font-serif text-lg sm:text-xl font-bold hover:text-primary">{item.productName}</Link>
                        <p className="text-sm text-muted-foreground mt-1">6000mg cannabinoids</p>
                      </div>
                      <p className="font-bold shrink-0 text-sm sm:text-base">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 mt-4 sm:mt-5">
                      <div className="flex items-center border border-border rounded-lg" aria-label={`Quantity for ${item.productName}`}>
                        <button onClick={() => updateQuantity(item.productSlug, item.quantity - 1)} className="p-2 sm:p-2.5 hover:bg-muted" aria-label="Decrease quantity"><Minus size={15} /></button>
                        <span className="w-7 sm:w-9 text-center text-sm font-semibold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.productSlug, item.quantity + 1)} className="p-2 sm:p-2.5 hover:bg-muted" aria-label="Increase quantity"><Plus size={15} /></button>
                      </div>
                      <button onClick={() => removeItem(item.productSlug)} className="text-muted-foreground hover:text-destructive flex items-center gap-1.5 text-sm" aria-label={`Remove ${item.productName}`}><Trash2 size={16} /><span className="hidden sm:inline">Remove</span></button>
                    </div>
                  </div>
                </article>
              ))}
              <div className="rounded-xl bg-primary/5 border border-primary/10 p-4 flex gap-3 text-sm">
                <Truck size={20} className="text-primary shrink-0" />
                <p>{itemCount >= 5 ? <strong>You unlocked free shipping.</strong> : <>Add <strong>{5 - itemCount} more {5 - itemCount === 1 ? "item" : "items"}</strong> for free shipping.</>}</p>
              </div>
            </div>

            <aside className="bg-white border border-border rounded-2xl p-6 lg:sticky lg:top-28 shadow-sm">
              <h2 className="font-serif text-2xl font-bold mb-6">Order summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className={shipping === 0 ? "text-primary font-semibold" : ""}>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span></div>
                <div className="border-t border-border pt-4 flex justify-between text-lg font-bold"><span>Total</span><span>${(subtotal + shipping).toFixed(2)}</span></div>
              </div>
              <Link href="/checkout" className="mt-6 w-full flex items-center justify-center bg-primary text-white font-semibold py-4 rounded-xl hover:bg-primary/90">Secure checkout</Link>
              <div className="mt-5 flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck size={16} className="text-primary shrink-0" /><span>Encrypted payment through Stripe. We never store your card details.</span></div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
