import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, LogOut, Package, ShoppingBag, UserRound } from "lucide-react";
import { logout, updateProfile } from "@/app/account/actions";
import { AddressBook } from "@/components/account/address-book";
import type { SavedAddress } from "@/components/account/address-form";
import { LoginForm } from "@/components/account/login-form";
import { inputCls, labelCls } from "@/components/forms/enquiry-form";
import { StatusPill } from "@/components/orders/order-detail";
import { formatDate, type Order } from "@/lib/orders";
import { inr } from "@/lib/site";
import { accountsEnabled, currentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <section className="container-x py-12 lg:py-16">
      <Suspense fallback={<div className="card mx-auto h-96 max-w-3xl animate-pulse" />}>
        <Account searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Account({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/account";

  if (!accountsEnabled()) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <UserRound className="mx-auto h-10 w-10 text-botanical" />
        <h1 className="mt-4 font-serif text-3xl text-forest">Accounts are coming soon</h1>
        <p className="mt-2 text-sm text-muted">You can still order as a guest and track your order with your order number.</p>
        <Link href="/track" className="mt-6 inline-flex h-11 items-center rounded-full bg-forest px-6 text-sm font-semibold text-ivory">Track an order</Link>
      </div>
    );
  }

  const { supabase, user } = await currentUser();
  if (!supabase || !user) return <LoginForm next={next} />;

  const [{ data: profile }, { data: orders }, { data: addresses }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    supabase.from("orders").select("id, created_at, status, total, items").order("created_at", { ascending: false }).limit(50),
    supabase.from("addresses").select("*").order("is_default", { ascending: false }).order("created_at"),
  ]);
  const name = profile?.full_name || user.email?.split("@")[0];

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="mt-2 font-serif text-4xl text-forest sm:text-5xl">Namaste, {name}</h1>
          <p className="mt-2 text-sm text-muted">{user.email}</p>
        </div>
        <form action={logout}>
          <button className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-forest hover:bg-sage-soft">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </form>
      </div>

      <section id="orders" className="scroll-mt-24">
        <h2 className="flex items-center gap-2 font-serif text-2xl text-forest"><Package className="h-6 w-6 text-botanical" />My orders</h2>
        {orders?.length ? (
          <ul className="mt-5 space-y-3">
            {(orders as Pick<Order, "id" | "created_at" | "status" | "total" | "items">[]).map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.id}`} className="card flex flex-wrap items-center justify-between gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <span>
                    <span className="block font-semibold text-forest">{o.id}</span>
                    <span className="text-sm text-muted">{formatDate(o.created_at)} · {o.items.reduce((n, i) => n + i.quantity, 0)} items</span>
                  </span>
                  <span className="flex items-center gap-4">
                    <StatusPill status={o.status} />
                    <span className="font-semibold text-forest">{inr(o.total)}</span>
                    <ChevronRight className="h-5 w-5 text-muted" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="card mt-5 p-8 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-sage" />
            <p className="mt-3 text-muted">You have not placed any orders yet.</p>
            <Link href="/products" className="mt-5 inline-flex h-11 items-center rounded-full bg-forest px-6 text-sm font-semibold text-ivory">Start shopping</Link>
          </div>
        )}
      </section>

      <section id="addresses" className="scroll-mt-24">
        <h2 className="font-serif text-2xl text-forest">Saved addresses</h2>
        <p className="mt-1 text-sm text-muted">Your default address is filled in automatically at checkout.</p>
        <div className="mt-5">
          <AddressBook addresses={(addresses ?? []) as SavedAddress[]} />
        </div>
      </section>

      <section id="profile" className="scroll-mt-24">
        <h2 className="font-serif text-2xl text-forest">Profile</h2>
        <form action={updateProfile} className="card mt-5 grid max-w-2xl gap-4 p-6 sm:grid-cols-2">
          <label className="block"><span className={labelCls}>Full name</span><input name="fullName" defaultValue={profile?.full_name ?? ""} autoComplete="name" className={inputCls} /></label>
          <label className="block"><span className={labelCls}>Mobile number</span><input name="phone" type="tel" defaultValue={profile?.phone ?? ""} autoComplete="tel" className={inputCls} /></label>
          <label className="block sm:col-span-2"><span className={labelCls}>Email</span><input value={user.email ?? ""} readOnly className={`${inputCls} bg-ivory text-muted`} /></label>
          <button className="h-11 rounded-full bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-deep sm:w-fit">Save profile</button>
        </form>
      </section>
    </div>
  );
}
