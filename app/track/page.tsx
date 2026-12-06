import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackForm } from "@/components/orders/track-form";

export const metadata: Metadata = { title: "Track your order", description: "Check the status of your Vardhman Ayurvedic order." };

export default function TrackPage() {
  return (
    <section className="container-x py-12 lg:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Order tracking</p>
        <h1 className="mt-3 font-serif text-4xl text-forest sm:text-5xl">Track your order</h1>
        <p className="mt-3 text-muted">Enter the order number from your confirmation email or screen, and the mobile number you used at checkout.</p>
      </div>
      <div className="mt-10">
        <Suspense fallback={<div className="card mx-auto h-48 max-w-2xl animate-pulse" />}>
          <TrackForm />
        </Suspense>
      </div>
    </section>
  );
}
