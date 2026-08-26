import { motion } from "framer-motion";
import { Link } from "wouter";
import { PRODUCTS } from "@/data/products";
import { ArrowRight, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";

import recoveryProLabel from "@assets/0de13f0a9b928b2c6927f02031f6f63f6c4ed67306c462177830d76cab1a7c_1786989228874.png";
import swingOilLabel from "@assets/c87ce90a0d0e309e0d67ce0b0baf38bc4a9db7b23b702d77a44f70f678ddc9_1786996908597.png";
import afterTheSunLabel from "@assets/d740c3d612d2bbca74a5c8d90b46e0559470e7139946a364e47d9f948f711b_1786990537211.png";
import handsFeetLabel from "@assets/a4ee7c720fb7a47b41fa0e6d3c3fb6cc6b51eeaada9682f9d9e3dbb11aba4b_1786989209009.png";

const images: Record<string, string> = {
  recoveryProLabel,
  swingOilLabel,
  afterTheSunLabel,
  handsFeetLabel
};

export default function Products() {
  const { addItem } = useCart();
  const { toast } = useToast();

  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="container mx-auto px-4 md:px-6">

        {/* Header */}
        <div className="max-w-3xl mb-10">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif text-5xl md:text-6xl font-bold mb-6 text-foreground"
          >
            The Collection
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground leading-relaxed"
          >
            Every product in our line features exactly 6000mg of highly-targeted cannabinoids, blended with therapeutic terpenes and botanicals for optimal localized relief.
          </motion.p>
        </div>

        {/* Fulfillment promise */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="max-w-xl mb-16 bg-white border border-border rounded-xl p-4 flex items-start gap-3"
        >
          <Truck className="text-primary shrink-0" size={21} />
          <div><p className="font-semibold text-sm">Planned fulfillment with tracked delivery</p><p className="text-xs text-muted-foreground mt-1">Every paid order moves through processing, packing, carrier handoff, and live shipment tracking.</p></div>
        </motion.div>

        {/* Products List */}
        <div className="space-y-24">
          {PRODUCTS.map((product, index) => {
            const isEven = index % 2 === 0;
            const imgKey = `${product.slug.replace(/-([a-z])/g, (_g, c) => c.toUpperCase())}Label`;

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
                className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center"
              >
                {/* Image Side */}
                <div className={`relative ${!isEven ? 'lg:order-2' : ''}`}>
                  <Link href={`/products/${product.slug}`} className="block relative group overflow-hidden rounded-2xl bg-white shadow-xl p-4 lg:p-8">
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity z-10"></div>
                    <img
                      src={images[imgKey]}
                      alt={product.name}
                      className="w-full h-auto object-contain transform group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute bottom-4 right-4 z-20 bg-primary text-white rounded-full p-3 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <ArrowRight size={24} />
                    </div>
                  </Link>
                </div>

                {/* Content Side */}
                <div className={`${!isEven ? 'lg:order-1' : ''}`}>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-bold mb-4 uppercase tracking-wider">
                    {product.application}
                  </div>

                  <h2 className="font-serif text-3xl md:text-4xl font-bold mb-2">
                    <Link href={`/products/${product.slug}`} className="hover:text-primary transition-colors">
                      {product.name}
                    </Link>
                  </h2>

                  <p className="text-2xl font-bold text-secondary mb-4">${product.price.toFixed(2)}</p>

                  <p className="text-lg font-medium text-foreground/80 mb-4">
                    {product.subtitle}
                  </p>

                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {product.description}
                  </p>

                  {/* Mini breakdown */}
                  <div className="bg-white rounded-xl border border-border p-5 mb-6">
                    <div className="flex items-center gap-2 text-primary font-bold mb-3 border-b border-border pb-3">
                      <ShieldCheck size={18} />
                      Total Cannabinoids: {product.totalCannabinoids}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-6 text-sm">
                      <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-0.5">CBD</span><span className="font-bold">{product.profile.cbd}</span></div>
                      <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-0.5">CBG</span><span className="font-bold">{product.profile.cbg}</span></div>
                      <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-0.5">Delta-9</span><span className="font-bold">{product.profile.thc}</span></div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      data-testid={`btn-add-${product.slug}`}
                      onClick={() => { addItem(product); toast({ title: "Added to cart", description: `${product.name} is ready for checkout.` }); }}
                      className="flex-1 bg-primary text-primary-foreground font-semibold py-3.5 px-6 rounded-xl hover:bg-primary/90 transition-colors text-center"
                    >
                      <span className="inline-flex items-center gap-2"><ShoppingBag size={17} />Add to cart — ${product.price.toFixed(2)}</span>
                    </button>
                    <Link
                      href={`/products/${product.slug}`}
                      className="flex items-center justify-center gap-2 font-medium text-primary border border-primary/30 rounded-xl px-5 py-3.5 hover:bg-primary/5 transition-colors group"
                    >
                      Details
                      <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Shipping note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 bg-secondary/10 border border-secondary/20 rounded-2xl p-6 text-center max-w-xl mx-auto"
        >
          <p className="text-foreground font-semibold mb-1">Free shipping on 5+ bottles</p>
          <p className="text-sm text-foreground/60">Otherwise a flat $5.00 shipping fee applies. A carrier tracking number is provided for every shipment.</p>
        </motion.div>

      </div>
    </div>
  );
}
