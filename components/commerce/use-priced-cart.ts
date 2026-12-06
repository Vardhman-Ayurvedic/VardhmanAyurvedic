"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-context";
import type { PricedCart } from "@/lib/pricing";

// Asks the server to price the cart so totals always use live prices and stock.
export function usePricedCart() {
  const { lines, ready } = useCart();
  const [priced, setPriced] = useState<PricedCart | null>(null);
  const key = JSON.stringify(lines);

  useEffect(() => {
    if (!ready) return;
    const ctrl = new AbortController();
    fetch("/api/cart/price", { method: "POST", headers: { "Content-Type": "application/json" }, body: key === "[]" ? '{"lines":[]}' : `{"lines":${key}}`, signal: ctrl.signal })
      .then((r) => r.json())
      .then(setPriced)
      .catch(() => {});
    return () => ctrl.abort();
  }, [key, ready]);

  return { lines, ready: ready && priced !== null, cart: priced };
}
