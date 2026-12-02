// Idempotent catalog seed: `pnpm db:seed` (safe to re-run; upserts on slug).
import { db } from "./index";
import { categories, products, type NewCategory } from "./schema";

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

const categoryRows: NewCategory[] = [
  { slug: "outerwear", name: "Outerwear", description: "Coats built for the season", imageUrl: img("photo-1483985988355-763728e1935b", 1000), isFeatured: true, sortOrder: 1 },
  { slug: "tailoring", name: "Tailoring", description: "Considered cuts, sharp lines", imageUrl: img("photo-1594938298603-c8148c4dae35", 1000), isFeatured: true, sortOrder: 2 },
  { slug: "bags", name: "Bags", description: "Structured, enduring pieces", imageUrl: img("photo-1584917865442-de89df76afd3", 1000), isFeatured: true, sortOrder: 3 },
  { slug: "knitwear", name: "Knitwear", description: "Texture for colder days", imageUrl: img("photo-1434389677669-e08b4cac3105", 1000), isFeatured: true, sortOrder: 4 },
  { slug: "accessories", name: "Accessories", description: "Details that finish a look", sortOrder: 5 },
  { slug: "dresses", name: "Dresses", description: "Easy, fluid silhouettes", sortOrder: 6 },
];

type SeedProduct = {
  slug: string;
  name: string;
  /** Category display name; matched to categoryRows by name. */
  category: string;
  /** Whole dollars; stored as cents. */
  price: number;
  image: string;
  description: string;
  details: string[];
  stock: number;
  isNew?: boolean;
};

const productRows: SeedProduct[] = [
  {
    slug: "structured-top-handle-bag",
    name: "Structured top-handle bag",
    category: "Bags",
    price: 1450,
    image: img("photo-1584917865442-de89df76afd3", 800),
    description: "A structured top-handle bag in smooth lacquered leather with a polished metal clasp.",
    details: ["Smooth leather exterior", "Top handle and detachable strap", "Metal turn-lock closure", "Made in Italy"],
    stock: 12,
    isNew: true,
  },
  {
    slug: "leather-biker-jacket",
    name: "Leather biker jacket",
    category: "Outerwear",
    price: 2290,
    image: img("photo-1551028719-00167b16eac5", 800),
    description: "A classic biker silhouette cut from supple leather, with asymmetric zip and notched lapels.",
    details: ["100% lambskin leather", "Asymmetric zip closure", "Fully lined", "Dry clean only"],
    stock: 3,
  },
  {
    slug: "satin-bomber-jacket",
    name: "Satin bomber jacket",
    category: "Outerwear",
    price: 890,
    image: img("photo-1591047139829-d91aecb6caea", 800),
    description: "A lightweight bomber in a warm rust tone with ribbed trims and a clean zip front.",
    details: ["Satin-finish shell", "Ribbed collar, cuffs and hem", "Zip sleeve pocket", "Regular fit"],
    stock: 18,
    isNew: true,
  },
  {
    slug: "fringed-knit-poncho",
    name: "Fringed knit poncho",
    category: "Knitwear",
    price: 640,
    image: img("photo-1434389677669-e08b4cac3105", 800),
    description: "An open-knit poncho with a relaxed V-neck and hand-finished fringe along the hem.",
    details: ["Cotton-blend open knit", "One size", "Hand-finished fringe", "Hand wash cold"],
    stock: 0,
  },
  {
    slug: "minimal-wrist-watch",
    name: "Minimal wrist watch",
    category: "Accessories",
    price: 520,
    image: img("photo-1523275335684-37898b6baf30", 800),
    description: "A minimalist watch with a matte dial and a soft silicone strap.",
    details: ["Quartz movement", "Silicone strap with pin buckle", "Water resistant to 30m", "Case diameter 40mm"],
    stock: 25,
  },
  {
    slug: "check-three-piece-suit",
    name: "Check three-piece suit",
    category: "Tailoring",
    price: 1980,
    image: img("photo-1594938298603-c8148c4dae35", 800),
    description: "A three-piece suit in a deep blue check, tailored with a clean shoulder and a slim leg.",
    details: ["Wool-blend check fabric", "Jacket, waistcoat and trousers", "Half-canvas construction", "Slim fit"],
    stock: 4,
  },
  {
    slug: "crew-neck-sweatshirt",
    name: "Crew-neck sweatshirt",
    category: "Knitwear",
    price: 320,
    image: img("photo-1620799140408-edc6dcb6d633", 800),
    description: "A heavyweight crew-neck sweatshirt in soft brushed cotton with ribbed trims.",
    details: ["Brushed cotton fleece", "Ribbed neck, cuffs and hem", "Relaxed fit", "Machine washable"],
    stock: 40,
  },
  {
    slug: "floral-wrap-dress",
    name: "Floral wrap dress",
    category: "Dresses",
    price: 760,
    image: img("photo-1496747611176-843222e1e57c", 800),
    description: "A fluid wrap dress with an all-over floral print and a flattering side tie.",
    details: ["Lightweight woven fabric", "Wrap front with side tie", "Midi length", "Fully lined"],
    stock: 7,
    isNew: true,
  },
];

async function main() {
  const insertedCategories = await Promise.all(
    categoryRows.map(({ slug, ...rest }) =>
      db
        .insert(categories)
        .values({ slug, ...rest })
        .onConflictDoUpdate({ target: categories.slug, set: rest })
        .returning({ id: categories.id, name: categories.name }),
    ),
  );
  const categoryIdByName = new Map(insertedCategories.flat().map((c) => [c.name, c.id]));

  // Sequential and reversed: "New arrivals" sorts newest first, so the first
  // array entry is inserted last and appears first on the homepage.
  for (const p of [...productRows].reverse()) {
    const categoryId = categoryIdByName.get(p.category);
    if (!categoryId) throw new Error(`Unknown category "${p.category}" for ${p.slug}`);
    const row = {
      name: p.name,
      description: p.description,
      details: p.details,
      priceCents: p.price * 100,
      imageUrl: p.image,
      categoryId,
      stock: p.stock,
      isNew: p.isNew ?? false,
    };
    await db
      .insert(products)
      .values({ slug: p.slug, ...row })
      .onConflictDoUpdate({ target: products.slug, set: row });
  }

  console.log(`Seeded ${categoryRows.length} categories and ${productRows.length} products.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
