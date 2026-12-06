"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-context";

export function AddToCartButton({ productSlug, variantId, quantity = 1, className = "", label = "Add to cart", compact = false }: { productSlug: string; variantId: string; quantity?: number; className?: string; label?: string; compact?: boolean }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        add(productSlug, variantId, quantity);
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-forest font-semibold text-ivory transition hover:bg-forest-deep active:scale-[0.98] ${compact ? "h-10 px-4 text-sm" : "h-12 px-6"} ${className}`}
    >
      {done ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
      {done ? "Added" : label}
    </button>
  );
}
