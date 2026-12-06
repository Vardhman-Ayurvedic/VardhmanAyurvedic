"use client";

import Image from "next/image";
import { useState } from "react";
import { Package } from "lucide-react";
import { photo } from "@/lib/images";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (!images.length) {
    return <div className="grid aspect-square place-items-center rounded-[2rem] bg-ivory text-sage shadow-soft"><Package className="h-20 w-20" /></div>;
  }
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-ivory shadow-soft">
        <Image src={photo(images[active], 1100)} alt={name} fill preload sizes="(min-width: 1024px) 45vw, 92vw" className={images[active].includes("unsplash") ? "object-cover" : "object-contain bg-white p-6"} />
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              className={`relative h-20 w-20 overflow-hidden rounded-2xl border-2 transition ${i === active ? "border-forest" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <Image src={photo(src, 200)} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
