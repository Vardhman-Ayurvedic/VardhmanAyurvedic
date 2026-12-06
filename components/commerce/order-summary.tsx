"use client";

import { useStore } from "@/components/site-context";
import { inr } from "@/lib/site";

export function OrderSummary({ subtotal, savings, shipping, total, children }: { subtotal: number; savings: number; shipping: number; total: number; children?: React.ReactNode }) {
  const { freeShippingAbove } = useStore();
  return (
    <div className="card p-6">
      <p className="font-serif text-xl text-forest">Order summary</p>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-semibold">{inr(subtotal)}</dd></div>
        {savings > 0 && <div className="flex justify-between text-botanical"><dt>You save on MRP</dt><dd className="font-semibold">{inr(savings)}</dd></div>}
        <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="font-semibold">{shipping ? inr(shipping) : "Free"}</dd></div>
        {shipping > 0 && <p className="text-xs text-muted">Add {inr(freeShippingAbove - subtotal)} more for free delivery.</p>}
        <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-semibold text-forest">Total</dt><dd className="font-serif text-2xl text-forest">{inr(total)}</dd></div>
      </dl>
      {children}
    </div>
  );
}
