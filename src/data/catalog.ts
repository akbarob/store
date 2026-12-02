// Marketing copy for the homepage. Catalog data (products, categories, stock) lives in Postgres;
// read it through src/lib/catalog.ts.
const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

export const hero = {
  eyebrow: "Winter 2026",
  title: "The Winter Edit",
  cta: { label: "Shop the collection", href: "/collections/winter" },
  image: img("photo-1539109136881-3be0616acf4b", 1400),
  alt: "A model in a pale blue coat and headscarf in front of a gothic cathedral",
};

export const editorial = {
  eyebrow: "Journal",
  title: "Wardrobe essentials, reconsidered",
  body: "A quieter approach to dressing: fewer, better pieces chosen for fit, fabric and longevity.",
  cta: { label: "Read the story", href: "/journal" },
  image: img("photo-1441986300917-64674bd600d8", 1600),
  alt: "Clothing and shoes displayed on shelves in a boutique",
};
