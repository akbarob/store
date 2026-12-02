import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getProductBySlug, getProductSlugs, getRelatedProducts } from "@/lib/catalog";
import { formatPrice, stockState } from "@/lib/format";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product ? { title: `${product.name} | Store`, description: product.description } : {};
}

const stockCopy = {
  "in-stock": { label: "In stock", dot: "bg-accent" },
  "low-stock": { label: "Low stock", dot: "bg-amber-600" },
  "sold-out": { label: "Sold out", dot: "bg-danger" },
} as const;

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const state = stockState(product.stock);
  const soldOut = state === "sold-out";
  const related = await getRelatedProducts(product.slug);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="container-page py-4">
          <nav aria-label="Breadcrumb" className="caption flex flex-wrap gap-2">
            <Link href="/" className="link-underline">Home</Link>
            <span aria-hidden>/</span>
            <span>{product.category.name}</span>
            <span aria-hidden>/</span>
            <span className="text-ink" aria-current="page">{product.name}</span>
          </nav>
        </div>

        <div className="lg:grid lg:grid-cols-[1.4fr_1fr]">
          {/* Imagery: swipeable strip on mobile, stacked large images on desktop */}
          <div className="flex snap-x snap-mandatory overflow-x-auto lg:block lg:overflow-visible [scrollbar-width:none]">
            {[false, true].map((detail) => (
              <div
                key={String(detail)}
                className="media-frame w-full shrink-0 snap-center lg:aspect-[4/5]"
              >
                <Image
                  src={product.imageUrl}
                  alt={detail ? `${product.name}, detail` : product.name}
                  fill
                  priority={!detail}
                  sizes="(min-width: 64rem) 58vw, 100vw"
                  className={detail ? "object-cover object-[50%_25%] scale-[1.7]" : "object-cover"}
                />
                {!detail && product.isNew && (
                  <span className="label absolute left-4 top-4 bg-canvas px-2 py-1">New</span>
                )}
              </div>
            ))}
          </div>

          {/* Information: sticky on desktop */}
          <div className="px-4 py-8 lg:px-12 lg:py-12">
            <div className="lg:sticky lg:top-[calc(var(--header-height-lg)+3rem)]">
              <p className="label text-ink-soft">{product.category.name}</p>
              <h1 className="title mt-3">{product.name}</h1>
              <p className="mt-4 text-lead">{formatPrice(product.priceCents)}</p>

              <p className="mt-6 flex items-center gap-2 caption" role="status">
                <span className={`inline-block size-2 rounded-full ${stockCopy[state].dot}`} aria-hidden />
                <span className="text-ink">
                  {stockCopy[state].label}
                  {state === "low-stock" && ` — only ${product.stock} left`}
                </span>
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <button type="button" className="btn btn-primary btn-block" disabled={soldOut}>
                  {soldOut ? "Sold out" : "Add to bag"}
                </button>
                {soldOut && (
                  <button type="button" className="btn btn-outline btn-block">Notify me when available</button>
                )}
              </div>

              <hr className="rule my-8" />
              <p className="text-ink-soft">{product.description}</p>

              <details className="group mt-8 border-y border-line" open>
                <summary className="label flex cursor-pointer list-none items-center justify-between py-4">
                  Details
                  <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
                </summary>
                <ul className="space-y-2 pb-5 caption">
                  {product.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </details>
              <details className="group border-b border-line">
                <summary className="label flex cursor-pointer list-none items-center justify-between py-4">
                  Shipping &amp; returns
                  <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 caption">Complimentary standard shipping. Free returns within 30 days.</p>
              </details>
            </div>
          </div>
        </div>

        <section className="section container-page">
          <h2 className="title mb-8 lg:mb-12">You may also like</h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
