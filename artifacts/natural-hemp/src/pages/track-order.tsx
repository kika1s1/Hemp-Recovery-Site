import { useEffect, useState } from "react";
import { Check, Clock3, ExternalLink, LockKeyhole, LogOut, Mail, MapPin, Package, ShieldCheck, Truck } from "lucide-react";

interface TrackedOrder { orderNumber: string; status: string; carrier?: string; trackingNumber?: string; trackingUrl?: string; estimatedDelivery?: string; shippingCity: string; shippingState: string; createdAt: string; items: { productName: string; quantity: number }[] }
const steps = ["processing", "packed", "shipped", "in_transit", "delivered"];
const labels: Record<string, string> = { pending: "Payment pending", processing: "Processing", packed: "Packed", shipped: "Shipped", in_transit: "In transit", delivered: "Delivered", cancelled: "Cancelled", refunded: "Refunded" };

async function readApiResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) throw new Error("Order tracking is temporarily unavailable.");
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}

export default function TrackOrder() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/orders/session")
      .then(readApiResponse)
      .then(async (session) => {
        const active = Boolean(session.authenticated);
        setAuthenticated(active);
        if (active) await loadOrder();
      })
      .catch(() => setAuthenticated(false));
  }, []);

  async function loadOrder() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/orders/track");
      if (response.status === 401) {
        setAuthenticated(false);
        setOrder(null);
        return;
      }
      const data = await readApiResponse(response);
      setOrder(data.order);
    } catch (reason: any) {
      setError(reason.message || "Unable to load order tracking.");
    } finally {
      setLoading(false);
    }
  }

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/orders/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });
      await readApiResponse(response);
      setAuthenticated(true);
      await loadOrder();
    } catch (reason: any) {
      setError(reason.message || "Unable to log in.");
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/orders/logout", { method: "POST" });
    setAuthenticated(false);
    setOrder(null);
    setOrderNumber("");
    setEmail("");
    setError("");
  }

  if (authenticated === null) return <div className="min-h-screen bg-background pt-32 flex justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"/></div>;
  if (!authenticated) return <OrderLogin orderNumber={orderNumber} email={email} error={error} loading={loading} onOrderNumber={setOrderNumber} onEmail={setEmail} onSubmit={login}/>;

  const currentIndex = order ? steps.indexOf(order.status) : -1;
  return <div className="min-h-screen bg-background pt-28 pb-20"><div className="container max-w-4xl mx-auto px-4 md:px-6">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-secondary text-sm font-bold uppercase tracking-[0.2em] mb-2">Shipment visibility</p><h1 className="font-serif text-4xl md:text-5xl font-bold">Your order journey</h1><p className="mt-3 text-muted-foreground">Secure tracking updates for your verified order.</p></div><button onClick={logout} className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:text-primary"><LogOut size={16}/>Sign out</button></div>
    {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {loading && !order && <div className="rounded-2xl border border-border bg-white p-14 text-center shadow-sm"><div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-primary border-t-transparent"/><p className="mt-4 text-sm text-muted-foreground">Loading your shipment…</p></div>}
    {order && <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
      <div className="bg-primary text-white p-6 flex flex-wrap justify-between gap-4"><div><p className="text-white/60 text-xs uppercase tracking-wider">Order</p><p className="font-bold text-xl">{order.orderNumber}</p></div><div className="sm:text-right"><p className="text-white/60 text-xs uppercase tracking-wider">Current status</p><p className="font-bold text-xl">{labels[order.status] || order.status}</p></div></div>
      <div className="p-5 sm:p-8">
        {!['cancelled','refunded'].includes(order.status) && <div className="grid grid-cols-5 mb-10">{steps.map((step, index) => { const done = index <= currentIndex; return <div key={step} className="relative text-center"><div className={`absolute top-4 left-0 right-0 h-0.5 ${index <= currentIndex ? 'bg-primary' : 'bg-border'} ${index === 0 ? 'left-1/2' : ''} ${index === steps.length - 1 ? 'right-1/2' : ''}`}/><div className={`relative z-10 w-8 h-8 mx-auto rounded-full flex items-center justify-center border-2 ${done ? 'bg-primary border-primary text-white' : 'bg-white border-border text-muted-foreground'}`}>{done ? <Check size={15}/> : index + 1}</div><p className={`mt-2 text-[10px] sm:text-xs ${done ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>{labels[step]}</p></div>})}</div>}
        <div className="grid md:grid-cols-3 gap-5"><div className="rounded-xl bg-background p-4"><p className="font-bold text-sm flex items-center gap-2 mb-2"><Package size={16} className="text-primary"/>Items</p>{order.items.map(item => <p key={item.productName} className="text-sm text-muted-foreground">{item.quantity} × {item.productName}</p>)}</div><div className="rounded-xl bg-background p-4"><p className="font-bold text-sm flex items-center gap-2 mb-2"><MapPin size={16} className="text-primary"/>Destination</p><p className="text-sm text-muted-foreground">{order.shippingCity}, {order.shippingState}</p></div><div className="rounded-xl bg-background p-4"><p className="font-bold text-sm flex items-center gap-2 mb-2"><Clock3 size={16} className="text-primary"/>Estimated delivery</p><p className="text-sm text-muted-foreground">{order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'Updates after dispatch'}</p></div></div>
        {order.trackingNumber && <div className="mt-5 border border-primary/15 bg-primary/5 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-wider text-muted-foreground">{order.carrier} tracking</p><p className="font-bold mt-1">{order.trackingNumber}</p></div>{order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg text-sm font-semibold">Carrier updates <ExternalLink size={15}/></a>}</div>}
      </div>
    </div>}
  </div></div>;
}

function OrderLogin({ orderNumber, email, error, loading, onOrderNumber, onEmail, onSubmit }: { orderNumber: string; email: string; error: string; loading: boolean; onOrderNumber: (value: string) => void; onEmail: (value: string) => void; onSubmit: (event: React.FormEvent) => void }) {
  return <div className="min-h-screen bg-background pt-28 pb-20"><div className="container max-w-4xl mx-auto px-4 md:px-6">
    <div className="grid overflow-hidden rounded-3xl border border-border bg-white shadow-xl shadow-primary/5 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative overflow-hidden bg-primary p-7 text-white sm:p-10"><div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full border border-white/10"/><div className="relative flex h-full min-h-64 flex-col"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10"><Truck size={23}/></div><div className="my-auto py-10"><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/55">Customer order access</p><h1 className="mt-3 font-serif text-4xl font-bold leading-tight">Track every step of your delivery.</h1><p className="mt-4 text-sm leading-6 text-white/65">Log in with the same email used at checkout to securely view shipment progress and carrier updates.</p></div><div className="flex items-center gap-2 text-xs text-white/55"><ShieldCheck size={16}/><span>Protected order information</span></div></div></section>
      <section className="p-6 sm:p-10 lg:p-12"><div className="mb-8"><div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><LockKeyhole size={20}/></div><h2 className="font-serif text-3xl font-bold text-primary">Order login</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Enter the details exactly as they appear in your confirmation email.</p></div>
        <form onSubmit={onSubmit} className="space-y-5">
          <label className="block text-sm font-semibold">Order number<input required value={orderNumber} onChange={(event) => onOrderNumber(event.target.value.toUpperCase())} autoComplete="off" placeholder="NHT-2026-ABC123" className="mt-2 w-full rounded-xl border border-border px-4 py-3.5 uppercase outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"/></label>
          <label className="block text-sm font-semibold">Email address<span className="relative mt-2 block"><Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"/><input required type="email" value={email} onChange={(event) => onEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" className="w-full rounded-xl border border-border py-3.5 pl-12 pr-4 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"/></span></label>
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"><LockKeyhole size={17}/>{loading ? "Verifying order…" : "Login"}</button>
        </form>
        <p className="mt-6 text-xs leading-5 text-muted-foreground">Having trouble? Check the order confirmation sent after checkout or contact customer support.</p>
      </section>
    </div>
  </div></div>;
}
