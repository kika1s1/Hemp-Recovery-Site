import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle2, Mail, MapPin, PackageCheck, Search } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface Order { orderNumber: string; customerEmail: string; customerName: string; totalAmount: number; shippingAddress: string; shippingAddress2?: string; shippingCity: string; shippingState: string; shippingZip: string; items: { productName: string; quantity: number }[] }

export default function OrderSuccess() {
  const params = new URLSearchParams(useSearch());
  const sessionId = params.get("session_id");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const { clearCart } = useCart();

  useEffect(() => {
    if (!sessionId) return setError("This confirmation link is incomplete.");
    fetch(`/api/orders/success?session_id=${encodeURIComponent(sessionId)}`)
      .then(async (response) => { const data = await response.json(); if (!response.ok || !data.success) throw new Error(data.error || "Payment is still processing."); return data.order; })
      .then((confirmed) => { setOrder(confirmed); clearCart(); })
      .catch((reason) => setError(reason.message));
  }, [sessionId]);

  if (error) return <div className="min-h-screen pt-32 px-4 text-center"><h1 className="font-serif text-3xl font-bold mb-3">We couldn't confirm the order</h1><p className="text-muted-foreground mb-6">{error}</p><Link href="/track-order" className="text-primary font-semibold">Track an existing order</Link></div>;
  if (!order) return <div className="min-h-screen pt-40 text-center"><div className="w-11 h-11 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"/><p className="text-muted-foreground">Confirming secure payment…</p></div>;

  return <div className="min-h-screen bg-background pt-28 pb-20 px-4"><div className="max-w-2xl mx-auto">
    <div className="text-center mb-8"><div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-5"><CheckCircle2 size={42}/></div><p className="text-secondary text-sm font-bold uppercase tracking-[0.2em] mb-2">Payment confirmed</p><h1 className="font-serif text-4xl md:text-5xl font-bold mb-3">Thank you, {order.customerName.split(" ")[0]}.</h1><p className="text-muted-foreground">Your recovery essentials are being prepared.</p></div>
    <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
      <div className="bg-primary text-white p-6 flex flex-wrap gap-4 justify-between"><div><p className="text-white/60 text-xs uppercase tracking-wider">Order number</p><p className="font-bold text-xl">{order.orderNumber}</p></div><div className="sm:text-right"><p className="text-white/60 text-xs uppercase tracking-wider">Total paid</p><p className="font-bold text-xl">${(order.totalAmount / 100).toFixed(2)}</p></div></div>
      <div className="p-6 space-y-5"><div><p className="font-bold mb-3 flex items-center gap-2"><PackageCheck size={18} className="text-primary"/>Order summary</p>{order.items.map((item) => <div key={item.productName} className="flex justify-between text-sm py-1.5"><span>{item.productName}</span><span className="text-muted-foreground">Qty {item.quantity}</span></div>)}</div><div className="border-t border-border pt-4 grid sm:grid-cols-2 gap-5 text-sm"><div><p className="font-bold flex items-center gap-2 mb-2"><Mail size={16} className="text-primary"/>Updates</p><p className="text-muted-foreground break-all">{order.customerEmail}</p></div><div><p className="font-bold flex items-center gap-2 mb-2"><MapPin size={16} className="text-primary"/>Shipping to</p><p className="text-muted-foreground">{order.shippingAddress}{order.shippingAddress2 ? `, ${order.shippingAddress2}` : ""}<br/>{order.shippingCity}, {order.shippingState} {order.shippingZip}</p></div></div></div>
    </div>
    <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 mt-5 flex gap-4"><Search className="text-primary shrink-0"/><div><p className="font-bold">Tracking is included</p><p className="text-sm text-muted-foreground mt-1">Log in with your order number and checkout email. Tracking activates as soon as the carrier scans your package.</p><Link href="/track-order" className="inline-block text-primary font-semibold text-sm mt-3">Log in to track this order →</Link></div></div>
    <div className="text-center mt-8"><Link href="/products" className="inline-flex bg-primary text-white px-7 py-3.5 rounded-xl font-semibold">Continue shopping</Link></div>
  </div></div>;
}
