import { motion } from "framer-motion";
import { Mail, Instagram, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Contact() {
  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-4xl md:text-5xl font-bold mb-6 text-foreground"
            >
              Get in Touch
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground"
            >
              Have questions about our products, wholesale opportunities, or your order? We're here to help.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-5 gap-12 bg-white rounded-3xl overflow-hidden shadow-sm border border-border">
            
            {/* Contact Info */}
            <div className="md:col-span-2 bg-primary text-white p-10 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
              
              <div className="relative z-10">
                <h3 className="font-serif text-3xl font-bold mb-8">Contact Information</h3>
                
                <div className="space-y-8">
                  <div className="flex items-start gap-4">
                    <Mail className="text-secondary shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold text-white mb-1">Email</h4>
                      <p className="text-white/70">hello@naturalhemptopicals.com</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <Instagram className="text-secondary shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold text-white mb-1">Social</h4>
                      <a href="https://instagram.com/naturalhemptopicals" target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white transition-colors">
                        @naturalhemptopicals
                      </a>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <MapPin className="text-secondary shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold text-white mb-1">Location</h4>
                      <p className="text-white/70">
                        New York State<br />
                        License: OCM-C-123456
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="relative z-10 mt-12 pt-8 border-t border-white/20">
                <p className="text-sm text-white/60 font-medium tracking-wide uppercase">
                  Better for you. Better for life.
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="md:col-span-3 p-10">
              <h3 className="font-serif text-2xl font-bold mb-6">Send us a message</h3>
              
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="first-name" className="text-sm font-medium text-foreground">First Name</label>
                    <Input id="first-name" placeholder="Jane" className="bg-background border-border" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="last-name" className="text-sm font-medium text-foreground">Last Name</label>
                    <Input id="last-name" placeholder="Doe" className="bg-background border-border" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-foreground">Email</label>
                  <Input id="email" type="email" placeholder="jane@example.com" className="bg-background border-border" />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="subject" className="text-sm font-medium text-foreground">Subject</label>
                  <Input id="subject" placeholder="How can we help?" className="bg-background border-border" />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-medium text-foreground">Message</label>
                  <Textarea 
                    id="message" 
                    placeholder="Write your message here..." 
                    className="min-h-[150px] bg-background border-border resize-y" 
                  />
                </div>
                
                <Button type="button" className="w-full sm:w-auto px-8 h-12 bg-primary hover:bg-primary/90 text-white">
                  Send Message
                </Button>
              </form>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}