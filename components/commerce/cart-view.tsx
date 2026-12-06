"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-context";
import { OrderSummary } from "@/components/commerce/order-summary";
import { usePricedCart } from "@/components/commerce/use-priced-cart";
import { photo } from "@/lib/images";
import { inr } from "@/lib/site";

export function CartView() {
  const { setQuantity, remove } = useCart();
  const { lines, ready, cart } = usePricedCart();

  if (!ready || !cart) return <div className="card h-64 animate-pulse" />;

  if (!lines.length) {
    return (
      <div className="card mx-auto max-w-xl p-12 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-sage" />
        <p className="mt-4 font-serif text-3xl text-forest">Your cart is empty</p>
        <p className="mt-2 text-muted">Explore Ayurvedic medicines, herbs and herbal care from trusted brands.</p>
        <Link href="/products" className="mt-6 inline-flex h-12 items-center rounded-full bg-forest px-7 font-semibold text-ivory hover:bg-forest-deep">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        {cart.items.map((i) => (
          <div key={i.variantId} className="card flex gap-4 p-4 sm:p-5">
            <Link href={`/products/${i.productSlug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-ivory">
              {i.image && <Image src={photo(i.image, 240)} alt={i.name} fill sizes="96px" className="object-cover" />}
            </Link>
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between gap-3">
                <div>
                  <Link href={`/products/${i.productSlug}`} className="font-serif text-lg text-forest hover:underline">{i.name}</Link>
                  <p className="text-xs text-muted">{i.variant} · {inr(i.price)} each</p>
                </div>
                <p className="font-semibold text-forest">{inr(i.lineTotal)}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex h-10 items-center rounded-full border border-line bg-white">
                  <button type="button" onClick={() => setQuantity(i.variantId, i.quantity - 1)} className="grid h-10 w-10 place-items-center" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
                  <span className="w-6 text-center text-sm font-semibold">{i.quantity}</span>
                  <button type="button" onClick={() => setQuantity(i.variantId, i.quantity + 1)} className="grid h-10 w-10 place-items-center" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
                </div>
                <button type="button" onClick={() => remove(i.variantId)} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-rx">
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              </div>
            </div>
          </div>
        ))}
        {cart.rejected.map((r) => (
          <div key={r.variantId} className="flex items-center justify-between gap-3 rounded-2xl border border-rx/20 bg-rx/5 px-4 py-3 text-sm text-rx">
            <span>{r.reason}</span>
            <button type="button" onClick={() => remove(r.variantId)} className="shrink-0 font-semibold underline">Remove</button>
          </div>
        ))}
      </div>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <OrderSummary subtotal={cart.subtotal} savings={cart.savings} shipping={cart.shipping} total={cart.total}>
          {cart.items.length > 0 && (
            <Link href="/checkout" className="mt-6 flex h-12 items-center justify-center rounded-full bg-forest font-semibold text-ivory hover:bg-forest-deep">Proceed to checkout</Link>
          )}
          <Link href="/products" className="mt-3 block text-center text-sm font-semibold text-forest hover:underline">Continue shopping</Link>
        </OrderSummary>
      </div>
    </div>
  );
}
