"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Product } from "@/lib/types";

export function ProductTabs({ product, reviewCount, reviewsSlot }: { product: Product; reviewCount: number; reviewsSlot: React.ReactNode }) {
  const tabs = [
    { id: "description", label: "Description" },
    { id: "ingredients", label: "Ingredients" },
    { id: "usage", label: "How to use" },
    { id: "reviews", label: `Reviews (${reviewCount})` },
    { id: "faqs", label: "FAQs" },
  ];
  const [tab, setTab] = useState("description");

  return (
    <div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${tab === t.id ? "bg-forest text-ivory" : "bg-white text-forest hover:bg-sage-soft"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card mt-6 p-6 sm:p-8" role="tabpanel">
        {tab === "description" && (
          <div className="max-w-3xl space-y-5">
            <p className="leading-relaxed text-ink/80">{product.description}</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex gap-2 text-sm text-ink/80"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-botanical" />{h}</li>
              ))}
            </ul>
          </div>
        )}
        {tab === "ingredients" && (
          <div className="max-w-3xl">
            <ul className="divide-y divide-line">
              {product.ingredients.map((i) => (
                <li key={i.name} className="flex justify-between gap-4 py-3 text-sm">
                  <span className="text-ink/85">{i.name}</span>
                  {i.quantity && <span className="font-semibold text-forest">{i.quantity}</span>}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">Always refer to the composition printed on the pack you receive.</p>
          </div>
        )}
        {tab === "usage" && (
          <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-ink/80">
            <div>
              <p className="font-semibold text-forest">Directions</p>
              <p className="mt-1">{product.howToUse}</p>
            </div>
            <div>
              <p className="font-semibold text-forest">Storage</p>
              <p className="mt-1">{product.storage}</p>
            </div>
            <p className="rounded-2xl bg-ivory p-4 text-xs text-muted">
              Information on this page is provided by the manufacturer and is for general reference only. It is not a substitute for advice from a qualified practitioner.
            </p>
          </div>
        )}
        {tab === "reviews" && reviewsSlot}
        {tab === "faqs" && (
          <div className="max-w-3xl divide-y divide-line">
            {product.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-forest">
                  {f.q}
                  <ChevronDown className="h-4 w-4 shrink-0 transition group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
