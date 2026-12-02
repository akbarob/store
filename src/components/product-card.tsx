import Image from "next/image";
import Link from "next/link";
import type { ProductSummary } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product, priority = false }: { product: ProductSummary; priority?: boolean }) {
  return (
    <Link href={`/products/${product.slug}`} className="product-card">
      <div className="product-card__media media-frame">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          priority={priority}
          sizes="(min-width: 80rem) 25vw, (min-width: 48rem) 33vw, 50vw"
          className="object-cover"
        />
        {product.isNew && (
          <span className="label absolute left-3 top-3 bg-canvas px-2 py-1">New</span>
        )}
      </div>
      <div className="product-card__body">
        <p className="product-card__name">{product.name}</p>
        <p className="product-card__price">{formatPrice(product.priceCents)}</p>
      </div>
    </Link>
  );
}
