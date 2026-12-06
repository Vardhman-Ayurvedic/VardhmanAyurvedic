import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmed } from "@/components/commerce/order-confirmed";

export const metadata: Metadata = { title: "Order Confirmed", robots: { index: false } };

export default function OrderConfirmedPage() {
  return (
    <section className="container-x py-16 lg:py-24">
      <Suspense fallback={<div className="card mx-auto h-80 max-w-xl animate-pulse" />}>
        <OrderConfirmed />
      </Suspense>
    </section>
  );
}
