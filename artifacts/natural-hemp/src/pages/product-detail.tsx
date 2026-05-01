import { useParams, Link } from "wouter";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { PRODUCTS, SHARED_CREDENTIALS } from "@/data/products";
import { ArrowLeft, CheckCircle2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

import recoveryProLabel from "@assets/442ffd625735f7d50bac88e9ab4a75ad40a8f47e7aa05d92d1ab50ee6a76ad_1777647121175.png";
import swingOilLabel from "@assets/ebbefb566b01e123eda1102e16cb5f856dd3d64a4f19c453650191b12cdd7b_1777647121175.png";
import afterTheSunLabel from "@assets/8b1ef0e77bd65812cada8443917dbeb239fab544fb825518f0ba013a197a99_1777647121175.png";
import handsFeetLabel from "@assets/0f3eb21423dbc845cbe47d35d223acc31beca326efbbb4e31ab99961d2cd1c_1777647121174.png";

const images = {
  recoveryProLabel,
  swingOilLabel,
  afterTheSunLabel,
  handsFeetLabel
};

export default function ProductDetail() {
  const { slug } = useParams();
  const product = PRODUCTS.find((p) => p.slug === slug);

  // Scroll to top on mount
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

  const imgKey = `${product.slug.replace(/-([a-z])/g, (g) => g[1].toUpperCase())}Label` as keyof typeof images;

  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        
        <Link href="/products" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-10 transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back to Collection
        </Link>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 mb-20">
          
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
            
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
              {product.name}
            </h1>
            
            <p className="text-xl font-medium text-secondary mb-8">
              {product.subtitle}
            </p>

            <p className="text-lg text-muted-foreground leading-relaxed mb-10">
              {product.description}
            </p>

            <div className="space-y-6 mb-10">
              <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10">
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

              <div>
                <h3 className="font-bold text-foreground mb-2">Ingredients</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{product.ingredients}</p>
              </div>
            </div>

            <Button className="w-full md:w-auto self-start h-14 px-10 text-lg bg-primary hover:bg-primary/90">
              Find a Retailer
            </Button>
          </motion.div>
        </div>

        {/* Athletic Compliance Notice (esp for Swing Oil) */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white border border-border rounded-3xl p-8 md:p-12 mb-20"
        >
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="bg-secondary/10 p-4 rounded-full text-secondary shrink-0">
              <ShieldAlert size={40} />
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