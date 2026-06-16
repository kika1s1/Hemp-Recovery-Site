import { motion } from "framer-motion";
import { Sprout, Award, Activity } from "lucide-react";
import missionImage from "@assets/3d4a01f09b5760e178ff61a3ebff0c7f9a47bf40144c51637e2c230b1e5c84_1777647121174.png";

export default function About() {
  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      
      {/* Hero */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold mb-8 text-foreground"
            >
              Rooted in nature.<br/>
              <span className="text-primary italic">Backed by science.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl md:text-2xl text-muted-foreground leading-relaxed"
            >
              Our mission is to harness the healing power of cannabis to create lotions that naturally nourish, soothe, and restore.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Image & Text Split */}
      <section className="py-16 bg-white border-y border-border">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-2 lg:order-1"
            >
              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6 text-foreground">The Apothecary Approach</h2>
              <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                <p>
                  Natural Hemp Topicals was born from a simple realization: most pain relief creams on the market are either full of synthetic chemicals that dry out the skin, or natural remedies that lack real clinical power.
                </p>
                <p>
                  We decided to build a bridge between the two. By taking premium, New York State licensed hemp extract and pairing it with targeted botanical terpenes (like Lemon Haze and Blue Dream), we created formulations that address specific physical needs.
                </p>
                <p>
                  Every product we make starts with a base of fractionated coconut oil and Vitamin E, ensuring that while the active ingredients do their work beneath the surface, your skin is being actively nourished and hydrated on top.
                </p>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-1 lg:order-2 rounded-3xl overflow-hidden shadow-2xl border border-border"
            >
              <img 
                src={missionImage} 
                alt="Botanical ingredients" 
                className="w-full h-auto object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-3 gap-10">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-primary/5 rounded-3xl p-8 border border-primary/10 text-center"
            >
              <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white mb-6">
                <Sprout size={32} />
              </div>
              <h3 className="font-serif text-2xl font-bold mb-4 text-primary">Plant Based</h3>
              <p className="text-muted-foreground leading-relaxed">
                We believe the earth provides the best medicine. Our formulas utilize the entourage effect of full-spectrum plant compounds.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-secondary/10 rounded-3xl p-8 border border-secondary/20 text-center"
            >
              <div className="mx-auto w-16 h-16 bg-secondary rounded-full flex items-center justify-center text-white mb-6">
                <Award size={32} />
              </div>
              <h3 className="font-serif text-2xl font-bold mb-4 text-secondary">Lab Tested</h3>
              <p className="text-muted-foreground leading-relaxed">
                GMP Manufactured and rigorously third-party tested. We verify every batch for potency, purity, and consistency.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-emerald-700/5 rounded-3xl p-8 border border-emerald-700/10 text-center"
            >
              <div className="mx-auto w-16 h-16 bg-emerald-700 rounded-full flex items-center justify-center text-white mb-6">
                <Activity size={32} />
              </div>
              <h3 className="font-serif text-2xl font-bold mb-4 text-emerald-800">For Athletes</h3>
              <p className="text-muted-foreground leading-relaxed">
                Localized application means zero bloodstream entry. Used by golfers and active professionals for compliant, targeted relief.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

    </div>
  );
}