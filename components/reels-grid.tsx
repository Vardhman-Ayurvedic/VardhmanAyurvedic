import Image from "next/image";
import { Play } from "lucide-react";
import { InstagramIcon } from "@/components/icons";
import type { Reel } from "@/lib/types";

export function ReelsGrid({ reels, className = "" }: { reels: Reel[]; className?: string }) {
  return (
    <div className={`no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6 ${className}`}>
      {reels.map((r) => (
        <a
          key={r.id}
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative aspect-[9/16] w-44 shrink-0 snap-start overflow-hidden rounded-[1.5rem] shadow-soft sm:w-auto"
        >
          <Image src={`${r.thumbnail}?auto=format&fit=crop&w=500&q=70`} alt={r.title} fill sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 45vw" className="object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/25" />
          <InstagramIcon className="absolute right-3 top-3 h-5 w-5 text-white" />
          <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/25 text-white backdrop-blur transition group-hover:scale-110">
            <Play className="h-5 w-5 fill-white" />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
            <p className="text-sm font-semibold leading-snug">{r.title}</p>
            <p className="mt-1 text-xs text-white/75">{r.handle}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
