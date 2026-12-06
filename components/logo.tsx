import Image from "next/image";
import Link from "next/link";

// The round Vardhman Ayurvedic badge. An uploaded logo (Admin > Website content) replaces it.
export function Logo({ light = false, logoUrl = "", size = "md" }: { light?: boolean; logoUrl?: string; size?: "md" | "lg" }) {
  const dims = size === "lg" ? "h-28 w-28" : "h-[3.75rem] w-[3.75rem] sm:h-[4.25rem] sm:w-[4.25rem]";
  return (
    <Link href="/" className="group flex shrink-0 items-center" aria-label="Vardhman Ayurvedic home">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo, any aspect ratio
        <img src={logoUrl} alt="Vardhman Ayurvedic" className={`h-12 w-auto max-w-56 object-contain sm:h-14 ${light ? "rounded-xl bg-ivory p-1.5" : ""}`} />
      ) : (
        <Image
          src="/logo.webp"
          alt="Vardhman Ayurvedic: Health, Beauty, Wellness"
          width={512}
          height={512}
          preload={!light}
          sizes={size === "lg" ? "112px" : "68px"}
          className={`${dims} rounded-full transition-transform duration-300 group-hover:scale-[1.03] ${light ? "shadow-lift" : "drop-shadow-sm"}`}
        />
      )}
    </Link>
  );
}
