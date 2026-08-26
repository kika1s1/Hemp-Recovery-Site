import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, BarChart3, Box, ChevronRight, CircleDollarSign, ExternalLink, Eye, EyeOff, LayoutDashboard, LockKeyhole, LogOut, Mail, Menu, PackageCheck, RefreshCw, Search, ShieldCheck, ShoppingBag, Truck, Users, X } from "lucide-react";

interface OrderItem { productName: string; quantity: number; unitPrice: number }
interface AdminOrder { id: string; orderNumber: string; customerName: string; customerEmail: string; totalAmount: number; status: string; paid: boolean; createdAt: string; carrier?: string; trackingNumber?: string; trackingUrl?: string; estimatedDelivery?: string; items: OrderItem[] }
interface DashboardData { summary: { revenue: number; orders: number; average_order_value: number; awaiting_shipment: number; active_shipments: number }; daily: { date: string; revenue: number; orders: number }[]; products: { name: string; units: number; revenue: number }[]; statuses: { status: string; count: number }[]; recentOrders: AdminOrder[] }

const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format((Number(cents) || 0) / 100);
const statusStyle: Record<string, string> = { pending: "bg-amber-50 text-amber-700", processing: "bg-blue-50 text-blue-700", packed: "bg-violet-50 text-violet-700", shipped: "bg-cyan-50 text-cyan-700", in_transit: "bg-indigo-50 text-indigo-700", delivered: "bg-emerald-50 text-emerald-700", cancelled: "bg-red-50 text-red-700", refunded: "bg-slate-100 text-slate-700" };
const label = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

async function readApiResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("The admin API is unavailable. Start the API server and refresh this page.");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}

export default function Admin() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<AdminOrder | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [orderSearch, setOrderSearch] = useState("");

  useEffect(() => { fetch("/api/admin/session").then(readApiResponse).then((value) => setAuthenticated(Boolean(value.authenticated))).catch(() => setAuthenticated(false)); }, []);
  useEffect(() => { if (authenticated) loadDashboard(); }, [authenticated]);
  async function loadDashboard() { setLoading(true); setError(""); try { const response = await fetch("/api/admin/dashboard"); if (response.status === 401) { setAuthenticated(false); return; } setData(await readApiResponse(response)); } catch (reason: any) { setError(reason.message || "Unable to load dashboard."); } finally { setLoading(false); } }
  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); setAuthenticated(false); setData(null); }

  if (authenticated === null) return <div className="min-h-screen bg-[#f4f6f8] flex items-center justify-center"><div className="w-10 h-10 border-4 border-[#17365f] border-t-transparent rounded-full animate-spin" /></div>;
  if (!authenticated) return <AdminLogin onSuccess={() => setAuthenticated(true)} />;

  const summary = data?.summary;
  const visibleOrders = (data?.recentOrders ?? []).filter((order) => {
    const query = orderSearch.trim().toLowerCase();
    return !query || `${order.orderNumber} ${order.customerName} ${order.customerEmail} ${order.trackingNumber ?? ""}`.toLowerCase().includes(query);
  });
  const kpis = [
    { title: "Gross revenue", value: money(summary?.revenue ?? 0), detail: "Paid orders before fees", icon: CircleDollarSign, color: "bg-emerald-50 text-emerald-700" },
    { title: "Paid orders", value: String(summary?.orders ?? 0), detail: `Average ${money(summary?.average_order_value ?? 0)}`, icon: ShoppingBag, color: "bg-blue-50 text-blue-700" },
    { title: "Ready to fulfill", value: String(summary?.awaiting_shipment ?? 0), detail: "Processing and packed", icon: PackageCheck, color: "bg-amber-50 text-amber-700" },
    { title: "Active shipments", value: String(summary?.active_shipments ?? 0), detail: "Shipped and in transit", icon: Truck, color: "bg-violet-50 text-violet-700" },
  ];

  return <div className="min-h-screen bg-[#f4f6f8] text-slate-900 flex">
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#102846] text-white transform transition-transform lg:translate-x-0 ${mobileNav ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="h-20 border-b border-white/10 flex items-center px-6"><div className="w-9 h-9 rounded-lg bg-white text-[#102846] font-serif font-black flex items-center justify-center mr-3">N</div><div><p className="font-bold tracking-wide text-sm">NATURAL HEMP</p><p className="text-[10px] text-white/45 uppercase tracking-[0.18em]">Super Admin</p></div></div>
      <nav className="p-4 space-y-1"><a href="#overview" className="flex items-center gap-3 px-3 py-3 rounded-lg bg-white/10 text-sm font-semibold"><LayoutDashboard size={18}/>Overview</a><a href="#revenue" className="flex items-center gap-3 px-3 py-3 rounded-lg text-white/65 hover:bg-white/5 hover:text-white text-sm"><BarChart3 size={18}/>Revenue analytics</a><a href="#products" className="flex items-center gap-3 px-3 py-3 rounded-lg text-white/65 hover:bg-white/5 hover:text-white text-sm"><Box size={18}/>Product performance</a><a href="#shipping" className="flex items-center gap-3 px-3 py-3 rounded-lg text-white/65 hover:bg-white/5 hover:text-white text-sm"><Truck size={18}/>Shipping</a><div className="pt-4 mt-4 border-t border-white/10"><div className="flex items-center gap-3 px-3 py-3 text-white/35 text-sm"><Users size={18}/>Customers</div></div></nav>
      <div className="absolute bottom-0 inset-x-0 p-4 border-t border-white/10"><button onClick={logout} className="w-full flex items-center gap-3 px-3 py-3 text-white/65 hover:text-white text-sm"><LogOut size={18}/>Sign out</button></div>
    </aside>
    {mobileNav && <button aria-label="Close navigation" onClick={() => setMobileNav(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden"/>}

    <main className="flex-1 lg:ml-64 min-w-0">
      <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-7 lg:px-9 sticky top-0 z-20"><div className="flex items-center gap-3"><button onClick={() => setMobileNav(true)} className="lg:hidden p-2"><Menu size={22}/></button><div><p className="font-bold">Operations overview</p><p className="text-xs text-slate-500 hidden sm:block">Revenue, products, orders, and shipment health</p></div></div><div className="flex items-center gap-2"><button onClick={loadDashboard} disabled={loading} className="border border-slate-200 rounded-lg p-2.5 text-slate-600 hover:bg-slate-50" aria-label="Refresh dashboard"><RefreshCw size={17} className={loading ? "animate-spin" : ""}/></button><div className="hidden sm:flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2"><div className="w-7 h-7 rounded-full bg-[#102846] text-white flex items-center justify-center text-xs font-bold">SA</div><div><p className="text-xs font-semibold">Super Admin</p><p className="text-[10px] text-emerald-600">● Secure session</p></div></div></div></header>

      <div id="overview" className="p-4 sm:p-7 lg:p-9 max-w-[1500px] mx-auto">
        <div className="flex flex-wrap justify-between gap-4 mb-7"><div><p className="text-sm text-slate-500 mb-1">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p><h1 className="font-serif text-3xl font-bold text-[#102846]">Business at a glance</h1></div><a href="#shipping" className="bg-[#102846] text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 self-end"><Truck size={16}/>Manage fulfillment</a></div>
        {error && <div className="mb-5 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">{error}</div>}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">{kpis.map(({ title, value, detail, icon: Icon, color }) => <article key={title} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p><p className="text-3xl font-bold mt-2 text-[#102846]">{loading && !data ? "—" : value}</p><p className="text-xs text-slate-500 mt-2">{detail}</p></div><div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}><Icon size={20}/></div></div></article>)}</div>

        <div id="revenue" className="grid xl:grid-cols-[1.7fr_1fr] gap-5 mb-7 scroll-mt-24">
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm"><div className="flex items-center justify-between mb-6"><div><h2 className="font-bold text-lg">Revenue trend</h2><p className="text-xs text-slate-500 mt-1">Paid sales over the last 14 days</p></div><span className="text-xs bg-slate-100 px-3 py-1.5 rounded-full text-slate-600">USD</span></div><div className="h-72"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data?.daily ?? []}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#17365f" stopOpacity={0.25}/><stop offset="95%" stopColor="#17365f" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb"/><XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis tickFormatter={(value) => `$${value / 100}`} tick={{ fontSize: 11 }} axisLine={false} tickLine={false}/><Tooltip formatter={(value) => [money(Number(value)), "Revenue"]}/><Area type="monotone" dataKey="revenue" stroke="#17365f" strokeWidth={2.5} fill="url(#revenueFill)"/></AreaChart></ResponsiveContainer></div></section>
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm"><h2 className="font-bold text-lg">Fulfillment mix</h2><p className="text-xs text-slate-500 mt-1 mb-5">Paid orders by current status</p><div className="space-y-4">{data?.statuses.length ? data.statuses.map((status) => { const total = Math.max(1, data.summary.orders); const percent = Math.round(Number(status.count) / total * 100); return <div key={status.status}><div className="flex justify-between text-sm mb-1.5"><span className="font-medium">{label(status.status)}</span><span className="text-slate-500">{status.count} · {percent}%</span></div><div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-[#17365f] rounded-full" style={{ width: `${percent}%` }}/></div></div>}) : <EmptyState icon={PackageCheck} text="No paid orders yet"/>}</div></section>
        </div>

        <section id="products" className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm mb-7 scroll-mt-24"><div className="flex items-center justify-between mb-6"><div><h2 className="font-bold text-lg">Product performance</h2><p className="text-xs text-slate-500 mt-1">Units and paid revenue by product</p></div><Box className="text-slate-400" size={20}/></div>{data?.products.length ? <div className="grid lg:grid-cols-[1fr_1fr] gap-7"><div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.products} layout="vertical" margin={{ left: 12 }}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tickFormatter={(value) => `$${value / 100}`} tick={{ fontSize: 10 }}/><YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 10 }}/><Tooltip formatter={(value) => [money(Number(value)), "Revenue"]}/><Bar dataKey="revenue" fill="#c8332e" radius={[0, 5, 5, 0]}/></BarChart></ResponsiveContainer></div><div className="divide-y divide-slate-100">{data.products.map((product, index) => <div key={product.name} className="py-3 flex items-center gap-3"><div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center font-bold text-xs text-slate-500">{index + 1}</div><div className="min-w-0 flex-1"><p className="font-semibold text-sm truncate">{product.name}</p><p className="text-xs text-slate-500">{product.units} units sold</p></div><p className="font-bold text-sm">{money(product.revenue)}</p></div>)}</div></div> : <EmptyState icon={BarChart3} text="Product sales will appear after the first paid order"/>}</section>

        <section id="shipping" className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden scroll-mt-24"><div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200"><div><h2 className="font-bold text-lg">Shipping command center</h2><p className="text-xs text-slate-500 mt-1">Tracking is required before dispatch</p></div><div className="relative"><Search size={15} className="absolute left-3 top-2.5 text-slate-400"/><input value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} placeholder="Search orders" className="border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-sm w-44 focus:outline-none focus:ring-2 focus:ring-[#17365f]/20"/></div></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[880px] text-sm"><thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500"><tr><th className="text-left px-6 py-3">Order</th><th className="text-left px-4 py-3">Customer</th><th className="text-left px-4 py-3">Products</th><th className="text-left px-4 py-3">Status</th><th className="text-left px-4 py-3">Tracking</th><th className="text-right px-4 py-3">Total</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y divide-slate-100">{visibleOrders.map((order) => <tr key={order.id} className="hover:bg-slate-50/70"><td className="px-6 py-4"><p className="font-bold text-[#17365f]">{order.orderNumber}</p><p className="text-xs text-slate-400 mt-1">{new Date(order.createdAt).toLocaleDateString()}</p></td><td className="px-4 py-4"><p className="font-medium">{order.customerName}</p><p className="text-xs text-slate-400 mt-1 max-w-36 truncate">{order.customerEmail}</p></td><td className="px-4 py-4"><p className="max-w-48 truncate">{order.items.map((item) => `${item.quantity}× ${item.productName}`).join(", ")}</p></td><td className="px-4 py-4"><span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle[order.status] || "bg-slate-100 text-slate-700"}`}>{label(order.status)}</span></td><td className="px-4 py-4">{order.trackingNumber ? <div><p className="font-medium">{order.carrier}</p><a href={order.trackingUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 flex items-center gap-1 mt-1">{order.trackingNumber}<ExternalLink size={10}/></a></div> : <span className="text-xs text-amber-700">Not assigned</span>}</td><td className="px-4 py-4 text-right font-bold">{money(order.totalAmount)}</td><td className="px-5 py-4"><button onClick={() => setEditing(order)} className="w-9 h-9 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center" aria-label={`Manage ${order.orderNumber}`}><ChevronRight size={17}/></button></td></tr>)}</tbody></table>{!visibleOrders.length && <EmptyState icon={Truck} text={orderSearch ? "No orders match that search" : "Orders awaiting fulfillment will appear here"}/>}</div>
        </section>
      </div>
    </main>
    {editing && (
      <FulfillmentModal
        order={editing}
        onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); loadDashboard(); }}
      />
    )}
  </div>;
}

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [loading, setLoading] = useState(false); const [showPassword, setShowPassword] = useState(false);
  async function submit(event: React.FormEvent) { event.preventDefault(); setLoading(true); setError(""); try { const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) }); await readApiResponse(response); onSuccess(); } catch (reason: any) { setError(reason.message || "Sign in failed."); } finally { setLoading(false); } }
  return <main className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,1.12fr)_minmax(440px,0.88fr)]">
    <section className="relative hidden lg:flex min-h-screen overflow-hidden bg-[#0b213e] px-12 py-10 xl:px-20 xl:py-14 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_12%,rgba(45,125,120,0.22),transparent_34%),radial-gradient(circle_at_85%_88%,rgba(200,51,46,0.18),transparent_34%)]"/>
      <div className="absolute -left-28 bottom-20 h-80 w-80 rounded-full border border-white/5"/>
      <div className="absolute -left-12 bottom-36 h-48 w-48 rounded-full border border-white/5"/>
      <div className="relative z-10 flex w-full max-w-2xl flex-col">
        <a href="/" aria-label="Go to Natural Hemp Topicals home page" className="flex w-fit items-center gap-3 rounded-xl outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b213e]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white font-serif text-xl font-black text-[#102846] shadow-lg shadow-black/10">N</div>
          <div><p className="text-sm font-bold tracking-[0.16em]">NATURAL HEMP TOPICALS</p><p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-white/45">Operations portal</p></div>
        </a>

        <div className="my-auto py-16">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-emerald-300/80">Command center</p>
          <h1 className="max-w-xl font-serif text-5xl font-bold leading-[1.06] xl:text-6xl">Operate with clarity.<br/><span className="text-white/45">Deliver with confidence.</span></h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-slate-300">A secure workspace for the people responsible for revenue, fulfillment, and every customer delivery.</p>

          <div className="mt-11 grid max-w-xl gap-3 sm:grid-cols-3">
            {[
              { icon: BarChart3, title: "Revenue", detail: "Live sales analytics" },
              { icon: PackageCheck, title: "Orders", detail: "Fulfillment control" },
              { icon: Truck, title: "Shipping", detail: "Mandatory tracking" },
            ].map(({ icon: Icon, title, detail }) => <div key={title} className="rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm"><Icon size={19} className="mb-4 text-emerald-300"/><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-white/45">{detail}</p></div>)}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/45"><ShieldCheck size={16} className="text-emerald-300"/><span>Private access for authorized operations personnel</span></div>
      </div>
    </section>

    <section className="relative flex min-h-screen items-center justify-center bg-[#f7f8fa] px-5 py-10 sm:px-10 lg:px-12 xl:px-20">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent lg:hidden"/>
      <div className="w-full max-w-md">
        <a href="/" aria-label="Go to Natural Hemp Topicals home page" className="mb-10 flex w-fit items-center gap-3 rounded-xl outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-[#17365f] focus-visible:ring-offset-4 lg:hidden">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102846] font-serif text-xl font-black text-white">N</div>
          <div><p className="text-sm font-bold tracking-[0.12em] text-[#102846]">NATURAL HEMP TOPICALS</p><p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-slate-400">Operations portal</p></div>
        </a>

        <div className="mb-8">
          <h2 className="font-serif text-4xl font-bold tracking-tight text-[#102846]">Welcome back</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">Sign in to manage sales, orders, products, and customer shipments.</p>
        </div>

        <form onSubmit={submit} className="space-y-5" noValidate>
          <label className="block text-sm font-semibold text-slate-800">Email address
            <span className="relative mt-2 block"><Mail aria-hidden="true" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" aria-describedby={error ? "admin-login-error" : undefined} className="h-13 w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-[15px] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#17365f] focus:ring-4 focus:ring-[#17365f]/10" placeholder="admin@naturalhemp.com"/></span>
          </label>
          <label className="block text-sm font-semibold text-slate-800">Password
            <span className="relative mt-2 block"><LockKeyhole aria-hidden="true" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/><input required type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" aria-describedby={error ? "admin-login-error" : undefined} className="h-13 w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-[15px] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#17365f] focus:ring-4 focus:ring-[#17365f]/10" placeholder="Enter your password"/><button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 flex -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span>
          </label>

          {error && <div id="admin-login-error" role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">{error}</div>}

          <button disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#102846] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-[#102846]/15 transition hover:bg-[#17365f] hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-[#17365f]/20 disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Verifying secure access…" : "Access operations dashboard"}{!loading && <ArrowRight size={17} className="transition-transform group-hover:translate-x-1"/>}</button>
        </form>

        <div className="mt-7 flex items-start gap-3 border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-600"/><p>Your session is encrypted, HTTP-only, and protected by rate-limited sign-in controls.</p></div>
        <p className="mt-10 text-center text-[11px] uppercase tracking-[0.14em] text-slate-400">Authorized personnel only</p>
      </div>
    </section>
  </main>;
}

function FulfillmentModal({ order, onClose, onSaved }: { order: AdminOrder; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ status: order.status, carrier: order.carrier || "", trackingNumber: order.trackingNumber || "", estimatedDelivery: order.estimatedDelivery?.slice(0, 10) || "" }); const [error, setError] = useState(""); const [saving, setSaving] = useState(false); const shippingStatus = ["shipped", "in_transit", "delivered"].includes(form.status);
  async function save(event: React.FormEvent) { event.preventDefault(); setSaving(true); setError(""); try { const response = await fetch(`/api/admin/orders/${order.id}/fulfillment`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); await readApiResponse(response); onSaved(); } catch (reason: any) { setError(reason.message || "Update failed."); } finally { setSaving(false); } }
  return <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><form onSubmit={save} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"><div className="bg-[#102846] text-white p-5 flex justify-between"><div><p className="text-xs uppercase tracking-wider text-white/55">Manage fulfillment</p><h2 className="font-bold text-xl mt-1">{order.orderNumber}</h2></div><button type="button" onClick={onClose} className="p-1 text-white/60 hover:text-white"><X size={22}/></button></div><div className="p-6 space-y-5"><label className="block text-sm font-semibold">Order status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-3 bg-white">{["processing","packed","shipped","in_transit","delivered","cancelled","refunded"].map((status) => <option key={status} value={status}>{label(status)}</option>)}</select></label><div className="grid sm:grid-cols-2 gap-4"><label className="text-sm font-semibold">Carrier {shippingStatus && <span className="text-red-600">*</span>}<select required={shippingStatus} value={form.carrier} onChange={(e) => setForm({ ...form, carrier: e.target.value })} className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-3 bg-white"><option value="">Select carrier</option>{["UPS","FedEx","USPS","DHL","Other"].map((carrier) => <option key={carrier}>{carrier}</option>)}</select></label><label className="text-sm font-semibold">Estimated delivery<input type="date" value={form.estimatedDelivery} onChange={(e) => setForm({ ...form, estimatedDelivery: e.target.value })} className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5"/></label></div><label className="block text-sm font-semibold">Tracking number {shippingStatus && <span className="text-red-600">*</span>}<input required={shippingStatus} value={form.trackingNumber} onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })} placeholder="Enter carrier tracking number" className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-3"/></label>{shippingStatus && <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-3 text-xs flex gap-2"><Truck size={16} className="shrink-0"/><span>Carrier and tracking are mandatory. Customers will see this information immediately on the tracking page.</span></div>}{error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-sm">{error}</div>}</div><div className="bg-slate-50 border-t border-slate-200 p-4 flex justify-end gap-3"><button type="button" onClick={onClose} className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-semibold">Cancel</button><button disabled={saving} className="px-5 py-2.5 bg-[#102846] text-white rounded-lg text-sm font-semibold disabled:opacity-60">{saving ? "Saving…" : "Save shipment"}</button></div></form></div>;
}

function EmptyState({ icon: Icon, text }: { icon: typeof Box; text: string }) { return <div className="py-12 text-center text-slate-400"><Icon size={30} className="mx-auto mb-3 opacity-50"/><p className="text-sm">{text}</p></div>; }
