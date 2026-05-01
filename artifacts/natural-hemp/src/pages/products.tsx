import { motion } from "framer-motion";
import { Link } from "wouter";
import { PRODUCTS } from "@/data/products";
import { ArrowRight, Info, ShieldCheck } from "lucide-react";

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

export default function Products() {
  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        
        {/* Header */}
        <div className="max-w-3xl mb-16">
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

        {/* Products List */}
        <div className="space-y-24">
          {PRODUCTS.map((product, index) => {
            const isEven = index % 2 === 0;
            const imgKey = `${product.slug.replace(/-([a-z])/g, (g) => g[1].toUpperCase())}Label` as keyof typeof images;
            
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
                  
                  <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                    <Link href={`/products/${product.slug}`} className="hover:text-primary transition-colors">
                      {product.name}
                    </Link>
                  </h2>
                  
                  <p className="text-lg font-medium text-foreground/80 mb-6">
                    {product.subtitle}
                  </p>
                  
                  <p className="text-muted-foreground leading-relaxed mb-8">
                    {product.description}
                  </p>

                  {/* Mini breakdown */}
                  <div className="bg-white rounded-xl border border-border p-6 mb-8">
                    <div className="flex items-center gap-2 text-primary font-bold mb-4 border-b border-border pb-3">
                      <ShieldCheck size={20} />
                      Total Cannabinoids: {product.totalCannabinoids}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 text-sm">
                      <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">CBD</span> <span className="font-bold">{product.profile.cbd}</span></div>
                      <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">CBG</span> <span className="font-bold">{product.profile.cbg}</span></div>
                      <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Delta-9</span> <span className="font-bold">{product.profile.thc}</span></div>
                    </div>
                  </div>

                  <Link 
                    href={`/products/${product.slug}`}
                    className="inline-flex items-center font-medium text-primary hover:text-primary/80 transition-colors group"
                  >
                    View full details and ingredients
                    <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </div>
        
      </div>
    </div>
  );
}