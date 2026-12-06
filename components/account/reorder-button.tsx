"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { useCart } from "@/components/cart-context";
import type { CartLine } from "@/lib/types";

// `lines` are worked out on the server against live stock and prices.
export function ReorderButton({ lines }: { lines: CartLine[] }) {
  const { add } = useCart();
  const router = useRouter();
  const [note, setNote] = useState("");

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          if (!lines.length) return setNote("These items are not available right now.");
          lines.forEach((l) => add(l.productSlug, l.variantId, l.quantity));
          router.push("/cart");
        }}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-deep"
      >
        <RotateCcw className="h-4 w-4" /> Order again
      </button>
      {note && <p className="mt-2 text-sm text-rx">{note}</p>}
    </div>
  );
}
