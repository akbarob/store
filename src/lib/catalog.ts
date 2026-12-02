// The storefront's only entry point for catalog reads.
// Every read is cached (Cache Components) for a few minutes and tagged "catalog";
// call revalidateTag(CATALOG_TAG) after any product/category/stock write.
import { asc, desc, eq, ne, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

export const CATALOG_TAG = "catalog";

export type CategorySummary = { slug: string; name: string };

export type ProductSummary = {
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  stock: number;
  isNew: boolean;
  category: CategorySummary;
};

export type ProductDetail = ProductSummary & {
  description: string;
  details: string[];
};

export type FeaturedCategory = CategorySummary & {
  description: string | null;
  imageUrl: string | null;
};

const summaryColumns = {
  slug: products.slug,
  name: products.name,
  priceCents: products.priceCents,
  imageUrl: products.imageUrl,
  stock: products.stock,
  isNew: products.isNew,
  category: { slug: categories.slug, name: categories.name },
};

export async function getFeaturedCategories(): Promise<FeaturedCategory[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  return db
    .select({
      slug: categories.slug,
      name: categories.name,
      description: categories.description,
      imageUrl: categories.imageUrl,
    })
    .from(categories)
    .where(eq(categories.isFeatured, true))
    .orderBy(asc(categories.sortOrder), asc(categories.name));
}

export async function getNewArrivals(limit = 8): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  return db
    .select(summaryColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.isNew), desc(products.createdAt), asc(products.id))
    .limit(limit);
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  const [row] = await db
    .select({ ...summaryColumns, description: products.description, details: products.details })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.slug, slug))
    .limit(1);

  return row ?? null;
}

/** Other products, same category first. */
export async function getRelatedProducts(slug: string, limit = 4): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  const categoryId = db
    .select({ id: products.categoryId })
    .from(products)
    .where(eq(products.slug, slug));

  return db
    .select(summaryColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(ne(products.slug, slug))
    .orderBy(
      sql`(${products.categoryId} = (${categoryId})) desc`,
      desc(products.isNew),
      asc(products.id),
    )
    .limit(limit);
}

export async function getProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  const rows = await db.select({ slug: products.slug }).from(products);
  return rows.map((r) => r.slug);
}
