import type { Metadata } from "next";
import { Suspense } from "react";
import type { SavedAddress } from "@/components/account/address-form";
import { CheckoutForm, type CheckoutAccount } from "@/components/commerce/checkout-form";
import { currentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

const onlineEnabled = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

export default function CheckoutPage() {
  return (
    <section className="container-x py-12 lg:py-16">
      <h1 className="font-serif text-4xl text-forest">Checkout</h1>
      <div className="mt-8">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <Checkout />
        </Suspense>
      </div>
    </section>
  );
}

async function Checkout() {
  const { supabase, user } = await currentUser();
  let account: CheckoutAccount = null;
  if (supabase && user) {
    const [{ data: profile }, { data: addresses }] = await Promise.all([
      supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
      supabase.from("addresses").select("*").order("is_default", { ascending: false }).order("created_at"),
    ]);
    account = {
      email: user.email ?? "",
      name: profile?.full_name ?? "",
      phone: profile?.phone ?? "",
      addresses: (addresses ?? []) as SavedAddress[],
    };
  }
  return <CheckoutForm onlineEnabled={onlineEnabled()} account={account} />;
}
