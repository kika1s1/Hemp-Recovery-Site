import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle, Package, Truck, Clock } from "lucide-react";

interface Preorder {
  productName: string;
  quantity: number;
  totalAmount: number;
  shippingFee: number;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
}

export default function PreorderSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const sessionId = params.get("session_id");
  const [preorder, setPreorder] = useState<Preorder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setError("No session ID found.");
      setLoading(false);
      return;
    }

    fetch(`/api/preorders/success?session_id=${sessionId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.preorder) {
          setPreorder(data.preorder);
        } else {
          setError("Could not verify your order. Please contact support.");
        }
      })
      .catch(() => setError("Something went wrong verifying your order."))
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-foreground/60">Confirming your pre-order…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24 px-4">
        <div className="text-center max-w-md">
          <p className="text-red-600 mb-6">{error}</p>
          <Link href="/products" className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-20 px-4">
      <div className="max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={40} className="text-primary" />
          </div>
          <h1 className="font-serif text-4xl font-bold text-foreground mb-3">You're in!</h1>
          <p className="text-lg text-foreground/70">Your pre-order is confirmed. We'll notify you as soon as we're ready to ship.</p>
        </motion.div>

        {preorder && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden mb-8"
          >
            <div className="bg-primary text-primary-foreground px-6 py-4">
              <p className="text-sm text-primary-foreground/70">Order confirmed for</p>
              <p className="font-semibold text-lg">{preorder.customerName}</p>
              <p className="text-primary-foreground/70 text-sm">{preorder.customerEmail}</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-foreground/60">Product</span>
                <span className="font-semibold text-foreground">{preorder.productName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-foreground/60">Quantity</span>
                <span className="font-semibold text-foreground">{preorder.quantity}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-foreground/60">Shipping</span>
                <span className="font-semibold text-foreground">
                  {preorder.shippingFee === 0 ? "FREE" : `$${(preorder.shippingFee / 100).toFixed(2)}`}
                </span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-bold text-foreground">Total Charged</span>
                <span className="font-bold text-foreground">${(preorder.totalAmount / 100).toFixed(2)}</span>
              </div>
              <div className="border-t border-border pt-3">
                <p className="text-sm text-foreground/60 mb-1">Ships to</p>
                <p className="text-sm text-foreground">
                  {preorder.shippingAddress}<br />
                  {preorder.shippingCity}, {preorder.shippingState} {preorder.shippingZip}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="space-y-4 mb-10"
        >
          {[
            { icon: Clock, title: "What happens next?", body: "We're building demand before ordering inventory. Once we hit 100 pre-orders, we place the order with our manufacturer." },
            { icon: Package, title: "We'll notify you", body: "You'll receive an email when we hit our goal and again when your order ships." },
            { icon: Truck, title: "Delivery timeline", body: "Once the goal is reached, expect delivery within 2–4 weeks to the address on file." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-4 bg-white rounded-xl border border-border p-4">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                <Icon size={18} className="text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm mb-1">{title}</p>
                <p className="text-sm text-foreground/60">{body}</p>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="text-center">
          <Link
            href="/products"
            data-testid="link-back-products"
            className="bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-semibold hover:bg-primary/90 transition-colors inline-block"
          >
            Pre-Order Another Product
          </Link>
        </div>
      </div>
    </div>
  );
}
