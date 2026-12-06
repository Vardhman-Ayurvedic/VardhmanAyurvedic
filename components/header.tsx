"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, PackageSearch, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { useCart } from "@/components/cart-context";
import { nav } from "@/lib/site";
import { useStore } from "@/components/site-context";

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function ActiveHeader() {
  return <HeaderView pathname={usePathname()} />;
}

export function HeaderView({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { count, ready } = useCart();
  const { logoUrl } = useStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : "/products");
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled ? "border-line bg-ivory-soft/90 shadow-soft backdrop-blur-md" : "border-transparent bg-ivory-soft"
        }`}
      >
        <div className="container-x flex h-20 items-center justify-between gap-2">
          <Logo logoUrl={logoUrl} />

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-3 py-2 text-[0.9rem] font-medium transition-colors ${
                  isActive(pathname, item.href) ? "bg-forest text-ivory" : "text-ink/80 hover:bg-sage-soft hover:text-forest"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <form onSubmit={submitSearch} className="relative hidden 2xl:block" role="search">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, herbs, brands"
                aria-label="Search products"
                className="h-10 w-56 rounded-full border border-line bg-white/70 pl-9 pr-4 text-sm outline-none transition focus:w-64 focus:border-botanical"
              />
            </form>
            <Link href="/products" className="hidden h-10 w-10 place-items-center rounded-full text-forest hover:bg-sage-soft sm:grid 2xl:hidden" aria-label="Search products">
              <Search className="h-5 w-5" />
            </Link>
            <Link href="/account" className="hidden h-10 w-10 place-items-center rounded-full text-forest hover:bg-sage-soft sm:grid" aria-label="My account">
              <UserRound className="h-5 w-5" />
            </Link>
            <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-full text-forest hover:bg-sage-soft" aria-label={ready ? `Cart, ${count} items` : "Cart"}>
              <ShoppingBag className="h-5 w-5" />
              {ready && count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-earth px-1 text-[0.65rem] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
            <Link
              href="/contact"
              className="ml-1 hidden whitespace-nowrap rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition hover:bg-forest-deep md:inline-flex"
            >
              Get in Touch
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-forest hover:bg-sage-soft xl:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-forest-deep/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-ivory-soft p-6 shadow-lift animate-fade-up">
            <div className="flex items-center justify-between">
              <Logo logoUrl={logoUrl} />
              <button type="button" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-sage-soft" aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={submitSearch} className="relative mt-6" role="search">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, herbs, brands"
                aria-label="Search products"
                className="h-11 w-full rounded-full border border-line bg-white pl-9 pr-4 text-sm outline-none focus:border-botanical"
              />
            </form>
            <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-2xl px-4 py-3 font-serif text-xl ${isActive(pathname, item.href) ? "bg-forest text-ivory" : "text-forest hover:bg-sage-soft"}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-6 grid grid-cols-2 gap-2 border-t border-line pt-6">
              <Link href="/account" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 rounded-full border border-line bg-white py-3 text-sm font-semibold text-forest">
                <UserRound className="h-4 w-4" /> My account
              </Link>
              <Link href="/track" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 rounded-full border border-line bg-white py-3 text-sm font-semibold text-forest">
                <PackageSearch className="h-4 w-4" /> Track order
              </Link>
            </div>
            <Link href="/contact" onClick={() => setOpen(false)} className="mt-auto rounded-full bg-forest py-3.5 text-center font-semibold text-ivory">
              Get in Touch
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
