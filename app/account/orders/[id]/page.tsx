import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { ReorderButton } from "@/components/account/reorder-button";
import { OrderDetail } from "@/components/orders/order-detail";
import type { Order, OrderEvent } from "@/lib/orders";
import { currentUser } from "@/lib/supabase/server";
import { getProduct } from "@/lib/catalogue";
import { getSiteContent } from "@/lib/content";
import type { CartLine } from "@/lib/types";

export const metadata: Metadata = { title: "Order details", robots: { index: false } };

export default function AccountOrderPage({ params }: PageProps<"/account/orders/[id]">) {
  return (
    <section className="container-x py-10 lg:py-14">
      <Link href="/account" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline"><ArrowLeft className="h-4 w-4" />My account</Link>
      <div className="mt-6">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <AccountOrder params={params} />
        </Suspense>
      </div>
    </section>
  );
}

async function AccountOrder({ params }: { params: PageProps<"/account/orders/[id]">["params"] }) {
  const { id } = await params;
  const { supabase, user } = await currentUser();
  if (!supabase || !user) redirect(`/account?next=/account/orders/${encodeURIComponent(id)}`);

  // Row Level Security only returns orders that belong to this customer.
  const [{ data: order }, { data: events }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle(),
    supabase.from("order_events").select("status, note, created_at").eq("order_id", id).order("created_at"),
  ]);
  if (!order) notFound();

  const o = order as Order;
  const [{ store }, products] = await Promise.all([getSiteContent(), Promise.all(o.items.map((i) => getProduct(i.product_slug)))]);
  const reorder: CartLine[] = o.items.flatMap((i, n) => {
    const p = products[n];
    const v = p?.variants.find((x) => x.id === i.variant_id || x.label === i.variant);
    return p?.purchasable && v?.inStock ? [{ productSlug: p.slug, variantId: v.id, quantity: i.quantity }] : [];
  });

  return <OrderDetail order={o} events={(events ?? []) as OrderEvent[]} whatsapp={store.whatsapp} actions={<ReorderButton lines={reorder} />} />;
}
