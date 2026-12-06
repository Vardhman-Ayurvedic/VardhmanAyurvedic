import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Package } from "lucide-react";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ClassBadge, Price } from "@/components/product/bits";
import { NotifyLink } from "@/components/product/notify-link";
import { discountPct, firstVariant } from "@/lib/catalogue-shared";
import { photo } from "@/lib/images";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const v = firstVariant(product);
  const off = v ? discountPct(v.mrp, v.price) : 0;
  const image = product.images[0];

  return (
    <article className="group card flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3.4] overflow-hidden bg-white">
        {image ? (
          <Image
            src={photo(image, 700)}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 33vw, 50vw"
            className={`transition duration-700 group-hover:scale-105 ${product.source === "demo" ? "object-cover" : "object-contain p-3"} ${product.inStock ? "" : "opacity-60 grayscale-[40%]"}`}
          />
        ) : (
          <span className="grid h-full place-items-center bg-ivory text-sage"><Package className="h-12 w-12" /></span>
        )}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <ClassBadge value={product.classification} className="bg-white/90 backdrop-blur" />
          {product.bestseller && <span className="rounded-full bg-forest px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-ivory">Bestseller</span>}
        </div>
        {off > 0 && product.purchasable && product.inStock && (
          <span className="absolute right-3 top-3 rounded-full bg-earth px-2.5 py-1 text-xs font-bold text-white">{off}% off</span>
        )}
        {!product.inStock && <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-1.5 text-center text-xs font-semibold text-white">Out of stock</span>}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link href={`/brands/${product.companySlug}`} className="line-clamp-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-earth-deep hover:text-forest">
          {product.companyName}
        </Link>
        <h3 className="mt-1.5 line-clamp-2 font-serif text-lg leading-snug text-forest">
          <Link href={`/products/${product.slug}`} className="decoration-sage underline-offset-4 hover:underline">{product.name}</Link>
        </h3>
        {v && <p className="mt-1 text-xs text-muted">{product.form ? `${product.form} · ` : ""}{v.label}{product.variants.length > 1 ? ` + ${product.variants.length - 1} more` : ""}</p>}
        <div className="mt-auto pt-4">
          {!product.purchasable ? (
            <>
              <p className="text-sm font-medium text-rx">Available against prescription</p>
              <Link href={`/products/${product.slug}#enquire`} className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-forest text-sm font-semibold text-forest transition hover:bg-forest hover:text-ivory">
                <MessageCircle className="h-4 w-4" /> Enquire
              </Link>
            </>
          ) : v ? (
            <>
              <Price mrp={v.mrp} price={v.price} />
              {product.inStock ? (
                <AddToCartButton productSlug={product.slug} variantId={v.id} compact className="mt-3 w-full" />
              ) : (
                <NotifyLink productName={product.name} className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-full border border-forest text-sm font-semibold text-forest hover:bg-sage-soft">
                  Notify me
                </NotifyLink>
              )}
            </>
          ) : (
            <Link href={`/products/${product.slug}#enquire`} className="inline-flex h-10 w-full items-center justify-center rounded-full border border-forest text-sm font-semibold text-forest">Enquire for price</Link>
          )}
        </div>
      </div>
    </article>
  );
}
