export interface Product {
  slug: string;
  name: string;
  category: "Tile adhesives" | "Grouts" | "Epoxy" | "Cleaners";
  description: string;
  weight: string;
  tds?: string;
  /** Page images in /documents/tds/<slug>, made by scripts/tds-pages.mjs. */
  tdsPages?: number;
  /** Label artwork that is not A4: shown as a scrolling list instead of a flip book. */
  tdsFlat?: boolean;
  title: string;
  tagline: string;
  rate?: number;
}
export const products: Product[] = [
  {
    slug: "k40",
    tds: "/models/pdf/K40_TDS.pdf",
    tdsPages: 6,
    title: "K40",
    tagline: "Strong & Durable Tile Adhesive",
    name: "K40",
    category: "Tile adhesives",
    description: "For floor and wall tiles.",
    weight: "20 kg",
  },
  {
    slug: "k50",
    tds: "/models/pdf/K50_TDS.pdf",
    tdsPages: 6,
    title: "K50",
    tagline: "Floor & Wall Tile Adhesive",
    name: "K50",
    category: "Tile adhesives",
    description: "For interior floor and wall tiles.",
    weight: "20 kg",
    rate: 1.5,
  },
  {
    slug: "k60",
    tds: "/models/pdf/K60_TDS.pdf",
    tdsPages: 6,
    title: "K60",
    tagline: "Superior Floor & Wall Tile Adhesive",
    name: "K60 Superior",
    category: "Tile adhesives",
    description: "For indoor tiling and external walls.",
    weight: "20 kg",
    rate: 1.5,
  },
  {
    slug: "k70",
    tds: "/models/pdf/K70_TDS.pdf",
    tdsPages: 6,
    title: "K70",
    tagline: "Enhanced Bonding Tiling Solution",
    name: "K70",
    category: "Tile adhesives",
    description: "For floor and wall tiles.",
    weight: "20 kg",
  },
  {
    slug: "k80",
    tds: "/models/pdf/K80_TDS.pdf",
    tdsPages: 6,
    title: "K80",
    tagline: "Superior Tile & Stone Adhesive",
    name: "K80 Superior",
    category: "Tile adhesives",
    description: "For natural stone and tile-on-tile work.",
    weight: "20 kg",
    rate: 1.6,
  },
  {
    slug: "k90",
    tds: "/models/pdf/K90_TDS.pdf",
    tdsPages: 6,
    title: "K90",
    tagline: "Paramount Tile & Stone Adhesive",
    name: "K90 Paramount",
    category: "Tile adhesives",
    description: "For exterior floors, elevations and stone.",
    weight: "20 kg",
    rate: 1.6,
  },
  {
    slug: "kamdhenu-x",
    tds: "/models/pdf/Kamdhenu_X_TDS.pdf",
    tdsPages: 8,
    title: "Kamdhenu X",
    tagline: "Infinity Stone & Tile Adhesive",
    name: "Kamdhenu X",
    category: "Tile adhesives",
    description: "Deformable adhesive for tile and stone.",
    weight: "20 kg",
  },
  {
    slug: "grout",
    tds: "/models/pdf/Tile_Grout_TDS.pdf",
    tdsPages: 6,
    title: "Tile Grout",
    tagline: "Tile & Stone Fixing Solution",
    name: "Kamdhenu Tile Grout",
    category: "Grouts",
    description: "For filling joints between tiles.",
    weight: "1 kg",
  },
  {
    slug: "infinia",
    tds: "/models/pdf/Infinia_TDS.pdf",
    tdsPages: 6,
    title: "Infinia",
    tagline: "High Performance 2K Epoxy Grout",
    name: "Infinia Epoxy Grout",
    category: "Epoxy",
    description: "An epoxy finish for tile joints.",
    weight: "1 kg or 5 kg",
  },
  {
    slug: "crystalx",
    tds: "/documents/crystalx-pack.pdf",
    tdsPages: 2,
    tdsFlat: true,
    title: "CrystalX",
    tagline: "Marble & Stone Cleaner",
    name: "CrystalX",
    category: "Cleaners",
    description: "Marble and stone cleaner.",
    weight: "1 L",
  },
  {
    slug: "shinex",
    tds: "/models/pdf/ShineX TDS.pdf",
    tdsPages: 4,
    title: "ShineX",
    tagline: "Advance Tile & Floor Cleaner",
    name: "ShineX",
    category: "Cleaners",
    description: "Tile and floor cleaner.",
    weight: "1 L",
  },
];
export const statistics: {
  label: string;
  value: number | null;
  suffix?: string;
}[] = [
  { label: "Projects completed", value: null },
  { label: "Cities served", value: null },
  { label: "Channel partners", value: null },
  { label: "Product SKUs", value: 11 },
];
export const slides = [
  {
    title: "Strength beneath",
    accent: "every surface",
    photo: "villa",
    product: products.find((p) => p.slug === "k90")!,
    copy: "Tile adhesives, grouts and epoxy solutions for Indian homes and construction projects.",
  },
  {
    title: "Made for",
    accent: "larger spaces",
    photo: "living",
    product: products.find((p) => p.slug === "kamdhenu-x")!,
    copy: "Kamdhenu X is a deformable adhesive for tile and natural stone, indoors and out.",
  },
  {
    title: "Beauty in",
    accent: "every detail",
    photo: "bath",
    product: products.find((p) => p.slug === "infinia")!,
    copy: "Finish the joints between your tiles with Kamdhenu Infinia Epoxy Grout.",
  },
];
export const resources = [
  ["Articles", "/articles"],
  ["Videos", "/videos"],
  ["Research", "/research"],
  ["FAQs", "/#faq"],
];
export const applications = [
  {
    name: "Interior flooring",
    slug: "flooring",
    alt: "Polished floor tiles in a sunlit living room",
    ids: ["k50", "k60", "k80"],
    text: "Choose by tile size and the surface beneath it. For tile over existing tile, start with K80.",
  },
  {
    name: "Wall tiling",
    slug: "walls",
    alt: "Installer pressing a wall tile into combed adhesive",
    ids: ["k50", "k60"],
    text: "Check the wall finish, tile weight and exposure to water before choosing an adhesive.",
  },
  {
    name: "Exterior facades",
    slug: "facades",
    alt: "Stone cladding around a glass entrance and exterior steps",
    ids: ["k90", "kamdhenu-x"],
    text: "Review the cladding weight, elevation and fixing design with your project engineer.",
  },
  {
    name: "Natural stone",
    slug: "stone",
    alt: "Green veined stone reception desk and polished stone floor",
    ids: ["k80", "k90", "kamdhenu-x"],
    text: "Test a sample first to see how the adhesive colour affects the finished stone.",
  },
  {
    name: "Large-format slabs",
    slug: "slabs",
    alt: "Installers positioning a large wall slab with a suction frame",
    ids: ["k90", "kamdhenu-x"],
    text: "Check flatness across the full span of the slab and verify adhesive contact during installation.",
  },
  {
    name: "Tile joints",
    slug: "joints",
    alt: "Installer aligning sheets of mosaic tiles with closely spaced joints",
    ids: ["grout", "infinia"],
    text: "Measure the joint width and fill depth to estimate the grout required for your layout.",
  },
];
export const faqs = [
  [
    "Which adhesive should I choose?",
    "Start with the surface, tile material and location. Use the applications guide to narrow the range, then confirm tile dimensions and site conditions with technical support.",
  ],
  [
    "Can I fix new tiles over existing tiles?",
    "K80 Superior lists tile-on-tile work as an application. Have an installer check that the existing tiles are secure, clean and suitable for bonding.",
  ],
  [
    "How much adhesive do I need?",
    "Enter the tiled area, bed thickness and wastage allowance in the coverage calculator. The estimate changes with the product and the condition of the base.",
  ],
  [
    "Should I use grey or white adhesive?",
    "For pale or translucent stone, try a white adhesive on a sample and inspect it after curing. Check the stone supplier’s guidance before making a final choice.",
  ],
  [
    "When can I grout after tiling?",
    "Follow the waiting time on your adhesive pack. The K90 Paramount directions specify a 24-hour wait before grouting. Other products and site conditions may differ.",
  ],
  [
    "What affects grout coverage?",
    "Smaller tiles create more joints per square metre. Wider or deeper joints also take more grout. Measure the actual tiles and joints before using the calculator.",
  ],
];
export const stories: {
  name: string;
  role: "Contractor" | "Architect" | "Dealer" | "Installer";
  photo: string;
  quote: string;
}[] = [];
export const videos = [
  {
    id: "onsite",
    title: "On site with Kamdhenu Adhesive",
    file: "/videos/tejas%20website%20video.mp4",
  },
  {
    id: "Way5bMh-eYg",
    title: "Trowel and Error: How to Set Tile the Right Way",
  },
  { id: "3oUVpjDzhKY", title: "Types of tile adhesives in India" },
  { id: "1mRcSycdtpI", title: "On site: pull-out testing in Tamil" },
];
