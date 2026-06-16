export interface CannabinoidProfile {
  cbd: string;
  cbg: string;
  cbn: string;
  cbc: string;
  thc: string;
  terpenes: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  ingredients: string;
  profile: CannabinoidProfile;
  totalCannabinoids: string;
  imageImport: string;
  application: string;
  color: string;
  price: number; // in dollars
}

export const PRODUCTS: Product[] = [
  {
    id: "1",
    slug: "recovery-pro",
    name: "Recovery Pro",
    subtitle: "Pump Release — 50 pumps, 125mg per pump",
    description: "Unmatched cannabinoid strength with medical terpenes creates the strongest topical available today. No one has this potency at this price point.",
    ingredients: "Fractionated Coconut Oil (MCT), Cannabis Sativa (Hemp) Extract, Blue Dream Terpenes, Arnica Montana Flower Extract, Menthol, Tocopherol (Vitamin E), Citric Acid",
    totalCannabinoids: "6000mg",
    profile: {
      cbd: "3500mg",
      cbg: "2000mg",
      cbn: "250mg",
      cbc: "250mg",
      thc: "125mg",
      terpenes: "500mg Blue Dream"
    },
    imageImport: "recoveryProLabel",
    application: "Pump",
    color: "bg-blue-900/10 text-blue-900",
    price: 39.99
  },
  {
    id: "2",
    slug: "swing-oil",
    name: "Swing Oil Roll On",
    subtitle: "Roll-on — 50 rolls, 125mg per roll",
    description: "For golfers, baseball players, and other athletes — targeted application via roll-on for precise, mess-free relief exactly where you need it most.",
    ingredients: "Fractionated Coconut Oil (MCT), Cannabis Sativa (Hemp) Extract, Lemon Haze Terpenes, Arnica Montana Flower Extract, Menthol, Tocopherol (Vitamin E), Citric Acid",
    totalCannabinoids: "6000mg",
    profile: {
      cbd: "3500mg",
      cbg: "2000mg",
      cbn: "250mg",
      cbc: "250mg",
      thc: "125mg",
      terpenes: "500mg Lemon Haze"
    },
    imageImport: "swingOilLabel",
    application: "Roll-on",
    color: "bg-amber-600/10 text-amber-700",
    price: 59.99
  },
  {
    id: "3",
    slug: "after-the-sun",
    name: "After The Sun Spray On",
    subtitle: "Spray — 50 sprays, 125mg per spray",
    description: "Soothes, hydrates and refreshes sun-exposed skin with the healing power of aloe and premium cannabinoids.",
    ingredients: "Aloe Barbadensis Leaf Juice, Fractionated Coconut Oil (MCT), Cannabis Sativa (Hemp) Extract, Lemon Haze Terpenes, Arnica Montana Flower Extract, Menthol, Tocopherol (Vitamin E), Citric Acid, Phenoxyethanol, Ethylhexylglycerin",
    totalCannabinoids: "6000mg",
    profile: {
      cbd: "3500mg",
      cbg: "2000mg",
      cbn: "250mg",
      cbc: "250mg",
      thc: "125mg",
      terpenes: "500mg Lemon Haze"
    },
    imageImport: "afterTheSunLabel",
    application: "Spray",
    color: "bg-orange-500/10 text-orange-600",
    price: 59.99
  },
  {
    id: "4",
    slug: "hands-feet",
    name: "Hands & Feet with Magnesium",
    subtitle: "Pump Release — 50 pumps, 125mg per pump",
    description: "Nourishes, soothes, and hydrates hard-working hands and feet. Enhanced with Magnesium Chloride for maximum restoration.",
    ingredients: "Fractionated Coconut Oil (MCT), Cannabis Sativa (Hemp) Extract, Lemon Haze Terpenes, Magnesium Chloride, Arnica Montana Flower Extract, Menthol, Tocopherol (Vitamin E), Aloe Vera Extract, Citric Acid",
    totalCannabinoids: "6000mg",
    profile: {
      cbd: "3500mg",
      cbg: "2000mg",
      cbn: "250mg",
      cbc: "250mg",
      thc: "125mg",
      terpenes: "500mg Lemon Haze + Magnesium"
    },
    imageImport: "handsFeetLabel",
    application: "Pump",
    color: "bg-emerald-700/10 text-emerald-800",
    price: 59.99
  }
];

export const SHARED_CREDENTIALS = [
  "Plant Based",
  "Lab Tested",
  "GMP Manufactured",
  "Third Party Verified",
  "New York State Licensed (License: OCM-C-123456)",
  "Non-greasy",
  "Fast Absorbing",
  "THC Compliant (<0.3% Delta-9 THC)",
  "Net Wt. 3.38 fl oz (100 mL)"
];