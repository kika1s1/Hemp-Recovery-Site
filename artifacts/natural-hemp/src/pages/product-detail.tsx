import { useParams, Link } from "wouter";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { PRODUCTS, SHARED_CREDENTIALS } from "@/data/products";
import { ArrowLeft, CheckCircle2, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";

import recoveryProLabel from "@assets/0de13f0a9b928b2c6927f02031f6f63f6c4ed67306c462177830d76cab1a7c_1786989228874.png";
import swingOilLabel from "@assets/c87ce90a0d0e309e0d67ce0b0baf38bc4a9db7b23b702d77a44f70f678ddc9_1786996908597.png";
import afterTheSunLabel from "@assets/d740c3d612d2bbca74a5c8d90b46e0559470e7139946a364e47d9f948f711b_1786990537211.png";
import handsFeetLabel from "@assets/a4ee7c720fb7a47b41fa0e6d3c3fb6cc6b51eeaada9682f9d9e3dbb11aba4b_1786989209009.png";

import bgRecoveryPro from "@assets/bg_recovery_pro.png";
import bgSwingOil from "@assets/bg_swing_oil.png";
import bgAfterTheSun from "@assets/bg_after_the_sun.png";
import bgHandsFeet from "@assets/bg_hands_feet.png";

const images: Record<string, string> = {
  recoveryProLabel,
  swingOilLabel,
  afterTheSunLabel,
  handsFeetLabel
};

const bgImages: Record<string, string> = {
  "recovery-pro": bgRecoveryPro,
  "swing-oil": bgSwingOil,
  "after-the-sun": bgAfterTheSun,
  "hands-feet": bgHandsFeet,
};

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { toast } = useToast();
  const product = PRODUCTS.find((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <h1 className="text-3xl font-serif mb-4">Product Not Found</h1>
        <Link href="/products" className="text-primary hover:underline">
          Return to Products
        </Link>
      </div>
    );
  }

  const imgKey = `${product.slug.replace(/-([a-z])/g, (_g, c) => c.toUpperCase())}Label`;
  const bgSrc = bgImages[product.slug];

  return (
    <div className="pt-24 pb-20 min-h-screen relative overflow-hidden">
      {/* Full-screen background image */}
      {bgSrc && (
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${bgSrc})` }}
        >
          {/* Subtle gradient — keeps text readable without hiding the image */}
          <div className="absolute inset-0 bg-background/60" />
        </div>
      )}
      <div className="container mx-auto px-4 md:px-6">

        <Link href="/products" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-10 transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back to Collection
        </Link>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 mb-16">

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-3xl p-6 lg:p-12 shadow-sm border border-border"
          >
            <img
              src={images[imgKey]}
              alt={product.name}
              className="w-full h-auto object-contain"
            />
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <div className="mb-2">
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${product.color}`}>
                {product.application}
              </span>
            </div>

            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-2">
              {product.name}
            </h1>

            <p className="text-3xl font-bold text-secondary mb-2">${product.price.toFixed(2)}</p>

            <p className="text-base font-medium text-muted-foreground mb-6">
              {product.subtitle}
            </p>

            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Cannabinoid profile */}
            <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10 mb-6">
              <h3 className="font-serif text-xl font-bold text-primary mb-4 border-b border-primary/10 pb-2">Cannabinoid Profile</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground font-medium">CBD</span>
                  <span className="font-bold text-foreground">{product.profile.cbd}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground font-medium">CBG</span>
                  <span className="font-bold text-foreground">{product.profile.cbg}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground font-medium">CBN</span>
                  <span className="font-bold text-foreground">{product.profile.cbn}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground font-medium">CBC</span>
                  <span className="font-bold text-foreground">{product.profile.cbc}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground font-medium">Delta-9 THC</span>
                  <span className="font-bold text-foreground">{product.profile.thc}</span>
                </div>
                <div className="col-span-2 pt-2 mt-2 border-t border-primary/10 flex justify-between items-center">
                  <span className="text-primary font-bold">Terpenes</span>
                  <span className="font-bold text-primary">{product.profile.terpenes}</span>
                </div>
              </div>
            </div>

            {/* Ingredients */}
            <div className="mb-8">
              <h3 className="font-bold text-foreground mb-2">Ingredients</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{product.ingredients}</p>
            </div>

            {/* Shipping plan */}
            <div className="mb-6 bg-white/80 border border-border rounded-xl p-4 flex gap-3">
              <Truck size={20} className="text-primary shrink-0" />
              <div><p className="font-semibold text-sm">Tracked shipping included</p><p className="text-xs text-muted-foreground mt-1">Follow processing, packing, carrier handoff, and delivery from your order page.</p></div>
            </div>

            {/* CTA */}
            <button
              data-testid={`btn-add-detail-${product.slug}`}
              onClick={() => { addItem(product); toast({ title: "Added to cart", description: `${product.name} is ready for checkout.` }); }}
              className="w-full bg-primary text-primary-foreground font-semibold py-4 px-8 rounded-xl hover:bg-primary/90 transition-colors text-lg"
            >
              <span className="inline-flex items-center gap-2"><ShoppingBag size={19} />Add to cart — ${product.price.toFixed(2)}</span>
            </button>
            <p className="text-xs text-center text-muted-foreground mt-2">
              Secure Stripe checkout. Free shipping on 5+ bottles.
            </p>
          </motion.div>
        </div>

        {/* Athletic Compliance */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white border border-border rounded-3xl p-8 md:p-12 mb-16"
        >
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="bg-secondary/10 p-4 rounded-full text-secondary shrink-0">
              <ShieldCheck size={40} />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-bold mb-4">Athletic Compliance & Drug Testing</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Cannabis topicals interact directly with skin receptors to provide localized relief. <strong>They do NOT enter the bloodstream</strong>, meaning they do not cause positive drug tests.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                In 2019, MLB officially removed natural cannabinoids from its prohibited substances list. In 2022, MLB became the first major US sports league to allow CBD company sponsorships. The NBA also removed marijuana from its banned substances list as of the 2023-2024 season. Our topicals are strictly compliant with the &lt;0.3% Delta-9 THC legal limit.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Shared Credentials */}
        <div>
          <h3 className="text-center font-serif text-2xl font-bold mb-8 text-primary">The Natural Hemp Standard</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {SHARED_CREDENTIALS.map((cred, idx) => (
              <div key={idx} className="flex items-center gap-3 bg-white p-4 rounded-xl border border-border">
                <CheckCircle2 size={18} className="text-secondary shrink-0" />
                <span className="text-sm font-medium">{cred}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
