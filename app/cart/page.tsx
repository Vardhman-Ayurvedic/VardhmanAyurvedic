import type { Metadata } from "next";
import { CartView } from "@/components/commerce/cart-view";

export const metadata: Metadata = { title: "Your Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <section className="container-x py-12 lg:py-16">
      <h1 className="font-serif text-4xl text-forest">Your cart</h1>
      <div className="mt-8">
        <CartView />
      </div>
    </section>
  );
}
