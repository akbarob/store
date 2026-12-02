import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { editorial, hero } from "@/data/catalog";
import { getFeaturedCategories, getNewArrivals } from "@/lib/catalog";

export default async function Home() {
  const [featured, newArrivals] = await Promise.all([getFeaturedCategories(), getNewArrivals()]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero: full-bleed overlay on mobile; split text | portrait image on desktop */}
        <section className="relative h-[calc(100svh-var(--header-height))] min-h-[32rem] max-h-[60rem] lg:grid lg:h-[calc(100svh-var(--header-height-lg))] lg:grid-cols-2">
          <div className="absolute inset-0 lg:relative lg:order-2">
            <Image
              src={hero.image}
              alt={hero.alt}
              fill
              priority
              sizes="(min-width: 64rem) 50vw, 100vw"
              className="object-cover object-[50%_30%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent lg:hidden" />
          </div>
          <div className="absolute inset-x-0 bottom-0 px-4 pb-10 text-canvas lg:static lg:order-1 lg:flex lg:flex-col lg:justify-center lg:bg-surface lg:px-16 lg:pb-0 lg:text-ink">
            <p className="label mb-4 lg:text-ink-soft">{hero.eyebrow}</p>
            <h1 className="display mb-8 max-w-xl">{hero.title}</h1>
            <div>
              <Link href={hero.cta.href} className="btn btn-inverse lg:hidden">{hero.cta.label}</Link>
              <Link href={hero.cta.href} className="btn btn-primary hidden lg:inline-flex">{hero.cta.label}</Link>
            </div>
          </div>
        </section>

        {/* Featured categories: 1 col → 2 → 4, tall portrait tiles */}
        <section className="section container-page">
          <div className="mb-8 flex items-end justify-between lg:mb-12">
            <h2 className="title">Featured collections</h2>
            <Link href="/collections" className="link hidden sm:inline">View all</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
            {featured.map((c) => (
              <Link key={c.slug} href={`/collections/${c.slug}`} className="group block">
                <div className="media-frame">
                  {c.imageUrl && (
                    <Image
                      src={c.imageUrl}
                      alt={c.name}
                      fill
                      sizes="(min-width: 64rem) 25vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div className="pt-4">
                  <h3 className="label">{c.name}</h3>
                  {c.description && <p className="caption mt-1">{c.description}</p>}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Product-focused: tight hairline grid */}
        <section className="pb-[var(--spacing-section)]">
          <div className="container-page mb-8 flex items-end justify-between lg:mb-12">
            <h2 className="title">New arrivals</h2>
            <Link href="/new" className="link">Shop all</Link>
          </div>
          <div className="container-page">
            <div className="product-grid">
              {newArrivals.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        </section>

        {/* Editorial split: image + copy, stacks on mobile */}
        <section className="grid lg:grid-cols-2">
          <div className="media-frame lg:aspect-auto lg:min-h-[40rem]">
            <Image src={editorial.image} alt={editorial.alt} fill sizes="(min-width: 64rem) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center gap-6 bg-surface px-4 py-16 lg:px-16 lg:py-24">
            <p className="label text-ink-soft">{editorial.eyebrow}</p>
            <h2 className="title max-w-md">{editorial.title}</h2>
            <p className="max-w-md text-ink-soft">{editorial.body}</p>
            <div>
              <Link href={editorial.cta.href} className="btn btn-outline">{editorial.cta.label}</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
