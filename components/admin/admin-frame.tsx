import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";
import { DbMissing } from "@/components/admin/sections";
import { requireAdmin } from "@/lib/server/admin-auth";
import { supabaseAdmin } from "@/lib/server/supabase";

const LINKS = [
  { id: "orders", href: "/admin", label: "Orders" },
  { id: "enquiries", href: "/admin/enquiries", label: "Enquiries" },
  { id: "reviews", href: "/admin/reviews", label: "Reviews" },
  { id: "products", href: "/admin/products", label: "Products" },
  { id: "brands", href: "/admin/brands", label: "Brands" },
  { id: "categories", href: "/admin/categories", label: "Categories" },
  { id: "import", href: "/admin/import", label: "Import & Excel" },
  { id: "content", href: "/admin/content", label: "Website content" },
] as const;

export type AdminSection = (typeof LINKS)[number]["id"];

export function AdminPage({ active, title, actions, children }: { active: AdminSection; title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="admin-area container-x py-8 lg:py-12">
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Gate active={active} title={title} actions={actions}>
          {children}
        </Gate>
      </Suspense>
    </section>
  );
}

async function Gate({ active, title, actions, children }: { active: AdminSection; title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Vardhman Ayurvedic admin</p>
          <h1 className="font-serif text-3xl text-forest sm:text-4xl">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <form action={logout}>
            <button className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-forest hover:bg-sage-soft">
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </form>
        </div>
      </div>
      <nav className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {LINKS.map((l) => (
          <Link key={l.id} href={l.href} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${active === l.id ? "bg-forest text-ivory" : "bg-white text-forest hover:bg-sage-soft"}`}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8">{supabaseAdmin() ? children : <DbMissing />}</div>
    </div>
  );
}
