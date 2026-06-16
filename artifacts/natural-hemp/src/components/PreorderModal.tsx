import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Package, Truck, ChevronDown, ChevronUp } from "lucide-react";

interface Product {
  slug: string;
  name: string;
}

interface PreorderModalProps {
  product: Product;
  onClose: () => void;
}

const PRICE_PER_BOTTLE = 59.99;
const SHIPPING_FEE = 5.00;
const FREE_SHIPPING_QTY = 5;

export function PreorderModal({ product, onClose }: PreorderModalProps) {
  const [step, setStep] = useState<"details" | "submitting">("details");
  const [quantity, setQuantity] = useState(1);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingZip: "",
  });
  const [error, setError] = useState("");

  const shipping = quantity >= FREE_SHIPPING_QTY ? 0 : SHIPPING_FEE;
  const subtotal = PRICE_PER_BOTTLE * quantity;
  const total = subtotal + shipping;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.customerName || !form.customerEmail || !form.shippingAddress || !form.shippingCity || !form.shippingState || !form.shippingZip) {
      setError("Please fill in all fields.");
      return;
    }

    setStep("submitting");

    try {
      const res = await fetch("/api/preorders/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          productName: product.name,
          quantity,
          ...form,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create checkout session");
      }

      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
      setStep("details");
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          transition={{ duration: 0.25 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="bg-primary text-primary-foreground p-6 rounded-t-2xl relative">
            <button
              onClick={onClose}
              data-testid="modal-close"
              className="absolute top-4 right-4 text-primary-foreground/70 hover:text-primary-foreground transition-colors"
            >
              <X size={20} />
            </button>
            <div className="flex items-center gap-3 mb-1">
              <Package size={20} className="text-secondary" />
              <span className="text-sm font-medium text-secondary uppercase tracking-widest">Pre-Order</span>
            </div>
            <h2 className="font-serif text-2xl font-bold">{product.name}</h2>
            <p className="text-primary-foreground/70 text-sm mt-1">6000mg Cannabinoids — Natural Hemp Topicals</p>
          </div>

          {/* Pre-order info banner */}
          <div className="bg-secondary/10 border-b border-secondary/20 px-6 py-3 flex items-start gap-3">
            <Truck size={18} className="text-secondary mt-0.5 shrink-0" />
            <p className="text-sm text-foreground/80 leading-snug">
              <strong className="text-foreground">Ships when we hit 100 pre-orders.</strong> Order today to secure your spot. Buy 5+ bottles for free shipping.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Quantity */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Quantity</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  data-testid="qty-decrease"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
                >
                  <ChevronDown size={16} />
                </button>
                <span className="text-xl font-bold w-8 text-center" data-testid="qty-value">{quantity}</span>
                <button
                  type="button"
                  data-testid="qty-increase"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
                >
                  <ChevronUp size={16} />
                </button>
                {quantity >= FREE_SHIPPING_QTY && (
                  <span className="text-sm text-primary font-medium bg-primary/10 px-3 py-1 rounded-full">
                    Free shipping!
                  </span>
                )}
              </div>
            </div>

            {/* Name + Email */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Full Name</label>
                <input
                  name="customerName"
                  value={form.customerName}
                  onChange={handleChange}
                  data-testid="input-name"
                  placeholder="Jane Smith"
                  className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Email</label>
                <input
                  type="email"
                  name="customerEmail"
                  value={form.customerEmail}
                  onChange={handleChange}
                  data-testid="input-email"
                  placeholder="jane@example.com"
                  className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Street Address</label>
              <input
                name="shippingAddress"
                value={form.shippingAddress}
                onChange={handleChange}
                data-testid="input-address"
                placeholder="123 Main Street, Apt 4B"
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <label className="block text-sm font-semibold text-foreground mb-1">City</label>
                <input
                  name="shippingCity"
                  value={form.shippingCity}
                  onChange={handleChange}
                  data-testid="input-city"
                  placeholder="New York"
                  className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">State</label>
                <input
                  name="shippingState"
                  value={form.shippingState}
                  onChange={handleChange}
                  data-testid="input-state"
                  placeholder="NY"
                  maxLength={2}
                  className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">ZIP Code</label>
                <input
                  name="shippingZip"
                  value={form.shippingZip}
                  onChange={handleChange}
                  data-testid="input-zip"
                  placeholder="10001"
                  maxLength={10}
                  className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
                />
              </div>
            </div>

            {/* Order summary */}
            <div className="bg-muted/50 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-foreground/70">
                <span>{quantity} x {product.name}</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-foreground/70">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-primary font-medium">FREE</span> : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground text-base">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {error && (
              <p className="text-red-600 text-sm bg-red-50 rounded-lg px-4 py-2" data-testid="form-error">{error}</p>
            )}

            <button
              type="submit"
              disabled={step === "submitting"}
              data-testid="btn-preorder-submit"
              className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-base"
            >
              {step === "submitting" ? "Redirecting to payment…" : `Pre-Order Now — $${total.toFixed(2)}`}
            </button>

            <p className="text-xs text-center text-foreground/50">
              Secured by Stripe. Your card is charged now. Full refund if we don't reach 100 pre-orders.
            </p>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
