import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, ArrowLeft, CreditCard, LockKeyhole, PackageCheck, ShieldCheck, TestTube2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

const inputClass = "w-full border border-border rounded-lg px-3.5 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary text-sm";

export default function Checkout() {
  const { items, itemCount, subtotal } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [stripeStatus, setStripeStatus] = useState<{ configured: boolean; mode: "test" | "live" | null } | null>(null);
  const [form, setForm] = useState({ customerName: "", customerEmail: "", customerPhone: "", shippingAddress: "", shippingAddress2: "", shippingCity: "", shippingState: "", shippingZip: "" });
  const shipping = itemCount >= 5 ? 0 : 5;

  useEffect(() => {
    fetch("/api/stripe/config")
      .then((response) => response.json())
      .then((status) => setStripeStatus(status))
      .catch(() => setStripeStatus({ configured: false, mode: null }));
  }, []);

  function update(event: React.ChangeEvent<HTMLInputElement>) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items: items.map(({ productSlug, quantity }) => ({ productSlug, quantity })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Checkout could not be started.");
      window.location.assign(data.url);
    } catch (reason: any) {
      setError(reason?.message || "Checkout could not be started.");
      setSubmitting(false);
    }
  }

  if (!items.length) {
    return <div className="min-h-screen pt-28 px-4 flex justify-center"><div className="max-w-lg text-center"><h1 className="font-serif text-3xl font-bold mb-3">Your cart is empty</h1><p className="text-muted-foreground mb-6">Add a product before checking out.</p><Link href="/products" className="bg-primary text-white px-6 py-3 rounded-xl font-semibold">Browse products</Link></div></div>;
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <div className="container max-w-6xl mx-auto px-4 md:px-6">
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary my-6"><ArrowLeft size={16} />Return to cart</Link>
        <div className="grid lg:grid-cols-[1fr_390px] gap-10 lg:gap-16 items-start">
          <form onSubmit={submit} className="space-y-6">
            <div>
              <p className="text-secondary text-sm font-bold uppercase tracking-[0.2em] mb-2">Secure checkout</p>
              <h1 className="font-serif text-4xl md:text-5xl font-bold">Where should we send it?</h1>
            </div>

            {stripeStatus?.mode === "test" && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 flex gap-3" data-testid="stripe-test-mode">
                <TestTube2 className="text-amber-700 shrink-0" size={22} />
                <div>
                  <p className="font-bold text-amber-900">Stripe demo mode — no real charge</p>
                  <p className="text-sm text-amber-800 mt-1">On Stripe Checkout, use card <strong>4242 4242 4242 4242</strong>, any future expiry, any 3-digit CVC, and any ZIP code.</p>
                </div>
              </div>
            )}

            {stripeStatus && !stripeStatus.configured && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex gap-3" role="alert">
                <AlertTriangle className="text-red-700 shrink-0" size={22} />
                <div><p className="font-bold text-red-900">Stripe setup is incomplete</p><p className="text-sm text-red-700 mt-1">A test or live Stripe secret key must be configured before checkout can open.</p></div>
              </div>
            )}

            <section className="bg-white border border-border rounded-2xl p-5 sm:p-7">
              <div className="flex items-center gap-3 mb-6"><div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">1</div><div><h2 className="font-bold text-lg">Contact</h2><p className="text-xs text-muted-foreground">For your receipt and shipping updates</p></div></div>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-sm font-semibold">Full name<input required name="customerName" autoComplete="name" value={form.customerName} onChange={update} className={`${inputClass} mt-1.5`} placeholder="Jane Smith" /></label>
                <label className="text-sm font-semibold">Email address<input required type="email" name="customerEmail" autoComplete="email" value={form.customerEmail} onChange={update} className={`${inputClass} mt-1.5`} placeholder="jane@example.com" /></label>
                <label className="text-sm font-semibold sm:col-span-2">Phone <span className="font-normal text-muted-foreground">(optional)</span><input name="customerPhone" type="tel" autoComplete="tel" value={form.customerPhone} onChange={update} className={`${inputClass} mt-1.5`} placeholder="(555) 123-4567" /></label>
              </div>
            </section>

            <section className="bg-white border border-border rounded-2xl p-5 sm:p-7">
              <div className="flex items-center gap-3 mb-6"><div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">2</div><div><h2 className="font-bold text-lg">Shipping address</h2><p className="text-xs text-muted-foreground">Used for delivery and tracking</p></div></div>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-sm font-semibold sm:col-span-2">Street address<input required name="shippingAddress" autoComplete="address-line1" value={form.shippingAddress} onChange={update} className={`${inputClass} mt-1.5`} placeholder="123 Main Street" /></label>
                <label className="text-sm font-semibold sm:col-span-2">Apartment, suite, etc. <span className="font-normal text-muted-foreground">(optional)</span><input name="shippingAddress2" autoComplete="address-line2" value={form.shippingAddress2} onChange={update} className={`${inputClass} mt-1.5`} placeholder="Apt 4B" /></label>
                <label className="text-sm font-semibold sm:col-span-2">City<input required name="shippingCity" autoComplete="address-level2" value={form.shippingCity} onChange={update} className={`${inputClass} mt-1.5`} placeholder="New York" /></label>
                <label className="text-sm font-semibold">State<input required name="shippingState" autoComplete="address-level1" maxLength={2} value={form.shippingState} onChange={update} className={`${inputClass} mt-1.5 uppercase`} placeholder="NY" /></label>
                <label className="text-sm font-semibold">ZIP code<input required name="shippingZip" autoComplete="postal-code" maxLength={10} value={form.shippingZip} onChange={update} className={`${inputClass} mt-1.5`} placeholder="10001" /></label>
              </div>
            </section>

            {error && <div role="alert" className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 text-sm">{error}</div>}
            <button disabled={submitting || !stripeStatus?.configured} className="w-full bg-primary text-white rounded-xl py-4 font-semibold text-base hover:bg-primary/90 disabled:opacity-60 flex items-center justify-center gap-2"><LockKeyhole size={18} />{submitting ? "Opening secure payment…" : stripeStatus === null ? "Checking Stripe…" : `Continue to Stripe · $${(subtotal + shipping).toFixed(2)}`}</button>
            <p className="text-xs text-center text-muted-foreground">By continuing, you agree to our terms and acknowledge our privacy policy.</p>
          </form>

          <aside className="bg-white border border-border rounded-2xl p-6 lg:sticky lg:top-28 shadow-sm">
            <h2 className="font-serif text-2xl font-bold mb-5">Your order</h2>
            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => <div key={item.productSlug} className="flex justify-between gap-4 text-sm"><div><p className="font-semibold">{item.productName}</p><p className="text-muted-foreground">Qty {item.quantity}</p></div><span>${(item.price * item.quantity).toFixed(2)}</span></div>)}
            </div>
            <div className="border-t border-border mt-5 pt-5 space-y-3 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${subtotal.toFixed(2)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping ? `$${shipping.toFixed(2)}` : "Free"}</span></div><div className="border-t border-border pt-4 flex justify-between text-lg font-bold"><span>Total</span><span>${(subtotal + shipping).toFixed(2)}</span></div></div>
            <div className="mt-6 space-y-3 text-xs text-muted-foreground"><div className="flex gap-2"><CreditCard size={16} className="text-primary" />Cards processed securely by Stripe</div><div className="flex gap-2"><PackageCheck size={16} className="text-primary" />Tracked delivery on every shipment</div><div className="flex gap-2"><ShieldCheck size={16} className="text-primary" />Third-party verified formula</div></div>
          </aside>
        </div>
      </div>
    </div>
  );
}
