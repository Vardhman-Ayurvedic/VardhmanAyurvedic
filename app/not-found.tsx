import Link from "next/link";
import { LeafMark } from "@/components/icons";

export default function NotFound() {
  return (
    <section className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <LeafMark className="mx-auto h-16 w-16 text-botanical" />
        <h1 className="mt-6 font-serif text-5xl text-forest">Page not found</h1>
        <p className="mt-3 text-muted">The page you are looking for has moved or no longer exists.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="rounded-full bg-forest px-6 py-3 font-semibold text-ivory">Go home</Link>
          <Link href="/products" className="rounded-full border border-forest px-6 py-3 font-semibold text-forest">Browse products</Link>
        </div>
      </div>
    </section>
  );
}
