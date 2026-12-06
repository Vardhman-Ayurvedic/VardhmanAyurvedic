"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Minus, Plus, ShieldCheck, Store, Truck } from "lucide-react";
import { useCart } from "@/components/cart-context";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { Price } from "@/components/product/bits";
import { WhatsAppIcon } from "@/components/icons";
import { inr, site, whatsappLink } from "@/lib/site";
import { useStore } from "@/components/site-context";
import type { Product } from "@/lib/types";

export function PurchasePanel({ product, companyName }: { product: Product; companyName: string }) {
  const [variantId, setVariantId] = useState((product.variants.find((v) => v.inStock) ?? product.variants[0])?.id ?? "");
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const store = useStore();
  const router = useRouter();
  const v = product.variants.find((x) => x.id === variantId);
  if (!v) return <p className="text-muted">Price on request. Please send an enquiry below.</p>;
  const ask = whatsappLink(store.whatsapp, `Hello, I have a question about ${product.name} (${v.label}) by ${companyName}.`);

  return (
    <div>
      {product.purchasable ? <Price mrp={v.mrp} price={v.price} size="lg" /> : <p className="font-serif text-2xl text-rx">Supplied against a valid prescription</p>}
      {product.purchasable && <p className="mt-1 text-xs text-muted">Inclusive of all taxes</p>}

      <div className="mt-6">
        <p className="text-sm font-semibold text-forest">Pack size</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {product.variants.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => setVariantId(x.id)}
              className={`rounded-2xl border px-4 py-2.5 text-left text-sm transition ${x.id === variantId ? "border-forest bg-forest text-ivory" : "border-line bg-white text-forest hover:border-forest"} ${!x.inStock ? "opacity-60" : ""}`}
            >
              <span className="block font-semibold">{x.label}</span>
              {product.purchasable && <span className={`block text-xs ${x.id === variantId ? "text-ivory/80" : "text-muted"}`}>{x.inStock ? inr(x.price) : "Out of stock"}</span>}
            </button>
          ))}
        </div>
      </div>

      {product.purchasable ? (
        v.inStock ? (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex h-12 items-center rounded-full border border-line bg-white">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-11 place-items-center text-forest" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid h-12 w-11 place-items-center text-forest" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
              </div>
              <AddToCartButton productSlug={product.slug} variantId={v.id} quantity={qty} className="min-w-36 flex-1 whitespace-nowrap" />
              <button
                type="button"
                onClick={() => {
                  add(product.slug, v.id, qty);
                  router.push("/checkout");
                }}
                className="h-12 basis-full whitespace-nowrap rounded-full bg-earth px-6 font-semibold text-white transition hover:bg-earth-deep sm:basis-auto sm:flex-1"
              >
                Buy now
              </button>
            </div>
            <div className="sticky-buy fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-ivory-soft/95 px-4 py-3 backdrop-blur md:hidden">
              <div className="flex-1">
                <p className="text-xs text-muted">{v.label}</p>
                <p className="font-semibold text-forest">{inr(v.price * qty)}</p>
              </div>
              <AddToCartButton productSlug={product.slug} variantId={v.id} quantity={qty} compact />
            </div>
          </>
        ) : (
          <a href={whatsappLink(store.whatsapp, `Hello, please let me know when ${product.name} (${v.label}) is back in stock.`)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full border border-forest font-semibold text-forest hover:bg-sage-soft">
            Notify me when available
          </a>
        )
      ) : (
        <div className="mt-6 rounded-3xl border border-rx/20 bg-rx/5 p-5">
          <p className="flex items-center gap-2 font-semibold text-rx"><FileText className="h-5 w-5" /> Prescription required</p>
          <p className="mt-2 text-sm text-ink/75">
            This medicine cannot be bought through online checkout. Send an enquiry with your prescription and our team will guide you on availability and supply as per applicable rules.
          </p>
          <a href="#enquire" className="mt-4 inline-flex h-11 items-center rounded-full bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-deep">Enquire with prescription</a>
        </div>
      )}

      <a href={ask} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#128C7E] hover:underline">
        <WhatsAppIcon className="h-4 w-4" /> Ask about this product on WhatsApp
      </a>

      <ul className="mt-8 grid gap-3 border-t border-line pt-6 text-sm sm:grid-cols-3">
        <li className="flex items-center gap-2 text-muted"><ShieldCheck className="h-5 w-5 text-botanical" />Genuine, since 1988</li>
        <li className="flex items-center gap-2 text-muted"><Truck className="h-5 w-5 text-botanical" />Free above ₹{store.freeShippingAbove}</li>
        <li className="flex items-center gap-2 text-muted"><Store className="h-5 w-5 text-botanical" />Pick up in {site.city}</li>
      </ul>
    </div>
  );
}
