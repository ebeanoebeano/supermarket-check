export const categories = [
  {
    id: 1,
    name: "Skincare",
    slug: "skincare",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
    count: "1245",
    bgColor: "from-rose-500/10 to-pink-600/10",
  },
  {
    id: 2,
    name: "Haircare",
    slug: "haircare",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&q=80",
    count: "928",
    bgColor: "from-amber-500/10 to-orange-600/10",
  },
  {
    id: 3,
    name: "Makeup",
    slug: "makeup",
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&q=80",
    count: "2156",
    bgColor: "from-red-500/10 to-rose-600/10",
  },
  {
    id: 4,
    name: "Fragrances",
    slug: "fragrances",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80",
    count: "1347",
    bgColor: "from-violet-500/10 to-purple-600/10",
  },
  {
    id: 5,
    name: "Body Care",
    slug: "body-care",
    image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&q=80",
    count: "856",
    bgColor: "from-teal-500/10 to-cyan-600/10",
  },
  {
    id: 6,
    name: "Nail Care",
    slug: "nail-care",
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=80",
    count: "932",
    bgColor: "from-pink-500/10 to-fuchsia-600/10",
  },
  {
    id: 7,
    name: "Men's Grooming",
    slug: "mens-grooming",
    image: "https://images.unsplash.com/photo-1621607512022-6aecc4fed814?w=600&q=80",
    count: "1874",
    bgColor: "from-blue-500/10 to-indigo-600/10",
  },
  {
    id: 8,
    name: "Tools & Brushes",
    slug: "tools-brushes",
    image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&q=80",
    count: "1243",
    bgColor: "from-emerald-500/10 to-green-600/10",
  },
];

export const brands = [
  {
    id: 1,
    name: "Fenty Beauty",
    slug: "fenty-beauty",
    image: "https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
  },
  {
    id: 2,
    name: "Charlotte Tilbury",
    slug: "charlotte-tilbury",
    image: "https://images.unsplash.com/photo-1631730359585-38a4935cbec4?w=600&q=80",
  },
  {
    id: 3,
    name: "The Ordinary",
    slug: "the-ordinary",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80",
  },
  {
    id: 4,
    name: "Olaplex",
    slug: "olaplex",
    image: "https://images.pexels.com/photos/3993447/pexels-photo-3993447.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
  },
  {
    id: 5,
    name: "MAC Cosmetics",
    slug: "mac-cosmetics",
    image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&q=80",
  },
  {
    id: 6,
    name: "Glossier",
    slug: "glossier",
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&q=80",
  },
];

export const mockProducts: Array<{
  id: number;
  title: string;
  images: string[];
  price: number;
  discount?: number;
  stockQuantity?: number;
  description?: string;
  features?: string[];
  category: string;
  brand: string;
}> = [
  {
    id: 1,
    title: "Luminous Glow Vitamin C Serum 30ml",
    images: [
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80",
      "https://images.unsplash.com/photo-1611080626919-7cf5a9dbab12?w=800&q=80",
    ],
    price: 18500,
    discount: 15,
    stockQuantity: 42,
    description:
      "Brightening Vitamin C serum that targets dark spots and uneven skin tone, leaving skin radiant and glowing.",
    features: [
      "20% Vitamin C concentration",
      "Ferulic acid stabilizer for potency",
      "Vegan and cruelty-free",
      "Suitable for all skin types",
      "Dermatologist tested",
    ],
    category: "skincare",
    brand: "The Ordinary",
  },
  {
    id: 2,
    title: "Intense Moisture Repair Hair Masque 500ml",
    images: [
      "https://images.unsplash.com/photo-1626015358912-80264e6b9d61?w=800&q=80",
      "https://images.unsplash.com/photo-1599305090598-fe179d501227?w=800&q=80",
    ],
    price: 12800,
    discount: 8,
    stockQuantity: 18,
    description:
      "Deep conditioning masque that restores moisture and shine to dry, damaged hair with keratin and argan oil.",
    features: [
      "Keratin bond repair technology",
      "Argan oil enriched formula",
      "Sulfate and paraben free",
      "For dry and damaged hair",
      "Professional salon grade",
    ],
    category: "haircare",
    brand: "Olaplex",
  },
  {
    id: 3,
    title: "Pro Filt'r Soft Matte Longwear Foundation",
    images: [
      "https://images.unsplash.com/photo-1586495777744-4e6232bf4b0e?w=800&q=80",
      "https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?w=800&q=80",
    ],
    price: 22000,
    discount: 0,
    stockQuantity: 31,
    description:
      "Full coverage, soft-matte foundation available in 50 shades for an inclusive, seamless finish.",
    features: [
      "40-hour wear tested",
      "SPF 15 sun protection",
      "Oil-controlling formula",
      "50 inclusive shade range",
      "Buildable full coverage",
    ],
    category: "makeup",
    brand: "Fenty Beauty",
  },
  {
    id: 4,
    title: "Pillow Talk Luxury Lip & Cheek Duo",
    images: [
      "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800&q=80",
      "https://images.unsplash.com/photo-1583241800614-be5b35a97da6?w=800&q=80",
    ],
    price: 28900,
    discount: 10,
    stockQuantity: 14,
    description:
      "Iconic bestselling dusky rose-pink shade for lips and cheeks. Universally flattering, wearable every day.",
    features: [
      "Multi-use lip and cheek product",
      "Buildable natural color",
      "Hydrating vitamin E formula",
      "Long-lasting pigment",
      "Award-winning shade",
    ],
    category: "makeup",
    brand: "Charlotte Tilbury",
  },
  {
    id: 5,
    title: "Niacinamide 10% + Zinc 1% Pore Minimiser",
    images: [
      "https://images.unsplash.com/photo-1601049676869-702ea24cfd58?w=800&q=80",
      "https://images.unsplash.com/photo-1617897903246-719242758050?w=800&q=80",
    ],
    price: 8400,
    discount: 12,
    stockQuantity: 27,
    description:
      "High-strength niacinamide serum that visibly minimizes pores and balances excess sebum production.",
    features: [
      "10% niacinamide + 1% zinc",
      "Pore-minimizing action",
      "Sebum regulating formula",
      "Water-based lightweight serum",
      "Suitable for oily skin",
    ],
    category: "skincare",
    brand: "The Ordinary",
  },
  {
    id: 6,
    title: "Boy Brow Eyebrow Pomade",
    images: [
      "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=800&q=80",
      "https://images.unsplash.com/photo-1631730358775-3df61c7cf5ee?w=800&q=80",
    ],
    price: 15200,
    discount: 20,
    stockQuantity: 56,
    description:
      "Cult-favorite brow pomade that grooms, shapes and fills brows for a full, natural look.",
    features: [
      "Buildable brow coverage",
      "Spoolie applicator included",
      "All-day hold formula",
      "Available in 6 shades",
      "Vegan formula",
    ],
    category: "makeup",
    brand: "Glossier",
  },
  {
    id: 7,
    title: "Studio Fix Fluid SPF 15 Foundation",
    images: [
      "https://images.unsplash.com/photo-1573575155376-b5010099301b?w=800&q=80",
      "https://images.unsplash.com/photo-1614862332009-e6e9c0f64d50?w=800&q=80",
    ],
    price: 19500,
    discount: 0,
    stockQuantity: 19,
    description:
      "Medium-to-full buildable coverage foundation with natural matte finish and SPF 15 protection.",
    features: [
      "SPF 15 broad spectrum",
      "Natural matte finish",
      "67 inclusive shades",
      "Oil-free formula",
      "12-hour wear tested",
    ],
    category: "makeup",
    brand: "MAC Cosmetics",
  },
  {
    id: 8,
    title: "Bond No. 9 Repair System Leave-In Treatment",
    images: [
      "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&q=80",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&q=80",
    ],
    price: 16700,
    discount: 18,
    stockQuantity: 11,
    description:
      "Revolutionary bond-building treatment that repairs broken hair bonds and prevents future breakage.",
    features: [
      "Bond repair technology",
      "Heat protection up to 230°C",
      "No rinse formula",
      "Reduces breakage by 68%",
      "For all hair types",
    ],
    category: "haircare",
    brand: "Olaplex",
  },
];
