import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import { Link } from "wouter";
import { PRODUCTS } from "@/data/products";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, ShieldCheck, Shield, Activity, Droplets, Sprout } from "lucide-react";

import allProductsLabel from "@assets/0de13f0a9b928b2c6927f02031f6f63f6c4ed67306c462177830d76cab1a7c_1786989228874.png";
import missionImage from "@assets/3d4a01f09b5760e178ff61a3ebff0c7f9a47bf40144c51637e2c230b1e5c84_1777647121174.png";
import recoveryProLabel from "@assets/0de13f0a9b928b2c6927f02031f6f63f6c4ed67306c462177830d76cab1a7c_1786989228874.png";

const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const STAGGER: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
};

export default function Home() {
  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center pt-24 pb-12 overflow-hidden bg-background">
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none mix-blend-multiply" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
        
        {/* Abstract decorative background blobs */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={STAGGER}
              className="max-w-2xl"
            >
              <motion.div variants={FADE_UP} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <ShieldCheck size={16} />
                <span>New York State Licensed</span>
              </motion.div>
              
              <motion.h1 variants={FADE_UP} className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] text-foreground mb-6">
                Rooted in <span className="text-primary italic">nature</span>.<br />
                Backed by <span className="text-secondary">science</span>.
              </motion.h1>
              
              <motion.p variants={FADE_UP} className="text-lg md:text-xl text-foreground/70 mb-8 leading-relaxed max-w-xl">
                Premium CBD topicals that harness the healing power of cannabis to naturally nourish, soothe, and restore. Better for you. Better for life.
              </motion.p>
              
              <motion.div variants={FADE_UP} className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="h-14 px-8 text-base bg-primary hover:bg-primary/90">
                  <Link href="/products">Shop the Collection</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-14 px-8 text-base border-primary/20 hover:bg-primary/5">
                  <Link href="/about">Our Mission</Link>
                </Button>
              </motion.div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative lg:h-[600px] flex items-center justify-center"
            >
              <div className="relative w-full aspect-square max-w-[500px] bg-white rounded-full shadow-2xl overflow-hidden border-8 border-background">
                <img 
                  src={allProductsLabel} 
                  alt="Natural Hemp Topicals Product Line" 
                  className="w-full h-full object-cover object-center scale-110"
                />
              </div>
              
              {/* Floating badges */}
              <div className="absolute top-10 right-0 bg-white p-4 rounded-xl shadow-xl shadow-black/5 animate-in fade-in zoom-in duration-1000 delay-500">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center text-secondary">
                    <Shield size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Verified</p>
                    <p className="font-bold text-sm">6000mg Cannabinoids</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CREDENTIALS BAR */}
      <section className="bg-primary text-primary-foreground py-10 border-y-4 border-secondary">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-x-12 gap-y-6 text-center text-sm md:text-base font-medium tracking-wide">
            <div className="flex items-center gap-2"><Sprout size={18} className="text-secondary" /> Plant Based</div>
            <div className="flex items-center gap-2"><Shield size={18} className="text-secondary" /> Lab Tested & Third Party Verified</div>
            <div className="flex items-center gap-2"><Activity size={18} className="text-secondary" /> THC Compliant (&lt;0.3%)</div>
            <div className="flex items-center gap-2"><Droplets size={18} className="text-secondary" /> Non-greasy & Fast Absorbing</div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCT */}
      <section className="py-24 bg-white relative">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={FADE_UP}
              className="order-2 md:order-1"
            >
              <h2 className="text-primary font-bold tracking-widest uppercase text-sm mb-3">Flagship Product</h2>
              <h3 className="font-serif text-4xl md:text-5xl font-bold mb-6">Recovery Pro</h3>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Designed for active lifestyles to soothe and restore muscles and joints. Packed with 6000mg of total cannabinoids and 500mg of Blue Dream Terpenes for maximum localized relief.
              </p>
              
              <ul className="space-y-4 mb-10">
                <li className="flex items-start gap-3">
                  <div className="mt-1 h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                  </div>
                  <div>
                    <strong className="block text-foreground">Targeted Relief</strong>
                    <span className="text-muted-foreground text-sm">Interacts directly with skin receptors, no bloodstream entry.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="mt-1 h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                  </div>
                  <div>
                    <strong className="block text-foreground">Athlete Approved</strong>
                    <span className="text-muted-foreground text-sm">Will not cause positive drug tests. Compliant for most sports.</span>
                  </div>
                </li>
              </ul>
              
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                <Link href="/products/recovery-pro">View Details <ArrowRight size={18} className="ml-2" /></Link>
              </Button>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="order-1 md:order-2 bg-background rounded-3xl p-8 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent"></div>
              <img 
                src={recoveryProLabel} 
                alt="Recovery Pro Label" 
                className="w-full h-auto rounded-xl shadow-2xl relative z-10 group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* FULL COLLECTION */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">The Collection</h2>
            <p className="text-lg text-muted-foreground">
              Four specialized formulations. One consistent promise: premium, plant-based relief backed by science.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCTS.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
              >
                <Link href={`/products/${product.slug}`}>
                  <Card className="h-full border-border/50 hover:border-primary/30 hover:shadow-xl transition-all duration-300 cursor-pointer group bg-white">
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className={`w-12 h-12 rounded-xl mb-6 flex items-center justify-center font-bold text-xl ${product.color}`}>
                        {product.name.charAt(0)}
                      </div>
                      <h3 className="font-serif text-xl font-bold mb-2 group-hover:text-primary transition-colors">{product.name}</h3>
                      <p className="text-sm font-medium text-secondary mb-4">{product.application}</p>
                      <p className="text-sm text-muted-foreground mb-6 flex-grow">{product.description.substring(0, 100)}...</p>
                      
                      <div className="flex items-center text-primary font-medium text-sm mt-auto">
                        Explore <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION/STORY */}
      <section className="py-24 bg-primary text-white overflow-hidden relative">
        <div className="absolute inset-0 z-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="rounded-3xl overflow-hidden border-4 border-white/10 shadow-2xl relative">
                <img 
                  src={missionImage} 
                  alt="Natural Hemp Botanical Ingredients" 
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-1000"
                />
              </div>
            </motion.div>
            
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={STAGGER}
            >
              <motion.h2 variants={FADE_UP} className="font-serif text-4xl md:text-5xl font-bold mb-6 text-white leading-tight">
                Crafted for those who demand <span className="text-secondary italic">better</span>.
              </motion.h2>
              <motion.p variants={FADE_UP} className="text-lg text-white/80 mb-6 leading-relaxed">
                We believe you shouldn't have to choose between natural ingredients and clinical efficacy. Our unique formulations combine the restorative properties of specific cannabis profiles with targeted botanicals and terpenes.
              </motion.p>
              <motion.p variants={FADE_UP} className="text-lg text-white/80 mb-10 leading-relaxed">
                Whether you're recovering from 18 holes, a marathon, or just the demands of daily life — we've formulated a solution that works exactly where you need it.
              </motion.p>
              <motion.div variants={FADE_UP}>
                <Button asChild variant="outline" size="lg" className="text-white border-white hover:bg-white hover:text-primary">
                  <Link href="/about">Read Our Story</Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
