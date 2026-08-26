import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { useCart } from "@/context/CartContext";

export function Navbar() {
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { itemCount } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeAtDesktop = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", closeAtDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("resize", closeAtDesktop);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
    { href: "/track-order", label: "Track Order" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        mobileMenuOpen
          ? "bg-background py-4"
          : isScrolled
          ? "bg-background/95 backdrop-blur-md shadow-sm border-b border-border/50 py-3"
          : "bg-background/80 backdrop-blur-sm py-4"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link href="/" className="flex min-w-0 items-center z-50">
          <span className="whitespace-nowrap font-serif text-base sm:text-xl lg:text-2xl font-bold tracking-tight text-primary">
            NATURAL HEMP TOPICALS<span className="text-secondary">.</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap text-sm font-medium transition-colors hover:text-secondary ${
                location === link.href ? "text-secondary" : "text-foreground/80"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/cart" aria-label={`Shopping cart with ${itemCount} items`} className="relative bg-primary text-primary-foreground p-2.5 rounded hover:bg-primary/90 transition-colors">
            <ShoppingBag size={19} />
            {itemCount > 0 && <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full bg-secondary text-white text-[10px] font-bold flex items-center justify-center">{itemCount}</span>}
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          className="lg:hidden z-50 text-foreground p-2 -mr-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          <Menu size={24} />
        </button>
      </div>
    </header>
    {typeof document !== "undefined" && createPortal(
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            id="mobile-navigation"
            className="fixed inset-0 z-[100] h-dvh bg-background overflow-y-auto lg:hidden"
          >
            <div className="min-h-full flex flex-col px-5 sm:px-8 pb-8">
              <div className="h-20 shrink-0 flex items-center justify-between border-b border-border/70">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="min-w-0">
                  <span className="whitespace-nowrap font-serif text-base sm:text-xl font-bold tracking-tight text-primary">
                    NATURAL HEMP TOPICALS<span className="text-secondary">.</span>
                  </span>
                </Link>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 -mr-2 text-foreground" aria-label="Close menu">
                  <X size={25} />
                </button>
              </div>

              <nav className="flex flex-col pt-5" aria-label="Mobile navigation">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-xl font-serif font-semibold py-4 border-b border-border/60 ${
                      location === link.href ? "text-secondary" : "text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto pt-8 space-y-3">
                <Link
                  href="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block bg-primary text-primary-foreground px-5 py-3.5 rounded-lg text-center font-medium"
                >
                  Shop Collection
                </Link>
                <Link href="/cart" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-2 border border-primary text-primary px-5 py-3.5 rounded-lg font-medium">
                  <ShoppingBag size={18} /> Cart {itemCount > 0 && `(${itemCount})`}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
    )}
    </>
  );
}
