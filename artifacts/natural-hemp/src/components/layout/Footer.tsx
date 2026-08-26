import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground pt-16 pb-8 border-t-4 border-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12 lg:mb-16">
          <div className="sm:col-span-2">
            <span className="font-serif text-2xl font-bold tracking-tight text-white mb-4 block">
              NATURAL HEMP<span className="text-secondary">.</span>
            </span>
            <p className="text-primary-foreground/80 max-w-sm mb-6 leading-relaxed">
              Rooted in nature. Backed by science. Made with care. 
              Premium CBD topicals designed to nourish, soothe, and restore.
            </p>
            <p className="text-secondary font-medium tracking-wide">
              Better for you. Better for life.
            </p>
          </div>
          
          <div>
            <h4 className="font-serif text-lg font-bold mb-4 text-white">Explore</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/products" className="text-primary-foreground/80 hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Our Mission
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-serif text-lg font-bold mb-4 text-white">Credentials</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li>New York State Licensed</li>
              <li>License: OCM-C-123456</li>
              <li>Plant Based & Lab Tested</li>
              <li>GMP Manufactured</li>
              <li>THC Compliant (&lt;0.3% Delta-9)</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-primary-foreground/20 pt-8 flex flex-col lg:flex-row items-center lg:items-start justify-between gap-4 text-center lg:text-left text-sm text-primary-foreground/60">
          <p>&copy; {new Date().getFullYear()} Natural Hemp Topicals. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="https://instagram.com/naturalhemptopicals" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              @naturalhemptopicals
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
