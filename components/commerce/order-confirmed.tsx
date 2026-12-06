"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/site";
import { useStore } from "@/components/site-context";

export function OrderConfirmed() {
  const params = useSearchParams();
  const { whatsapp } = useStore();
  const id = params.get("id")?.replace(/[^A-Z0-9]/gi, "").slice(0, 20) ?? "";
  const paid = params.get("paid") === "1";

  return (
    <div className="card mx-auto max-w-xl p-10 text-center sm:p-12">
      <CheckCircle2 className="mx-auto h-14 w-14 text-botanical" />
      <h1 className="mt-4 font-serif text-4xl text-forest">Thank you for your order</h1>
      {id && <p className="mt-3 text-muted">Order number <span className="font-semibold text-forest">{id}</span></p>}
      <p className="mt-3 text-sm text-muted">
        {paid ? "Your payment was successful." : "You will pay in cash when your order is delivered."} Our team will confirm your order on call or WhatsApp shortly.
      </p>
      <p className="mt-2 text-sm text-muted">
        Logged in? This order is saved under <Link href="/account#orders" className="font-semibold text-forest underline">My orders</Link>.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href={whatsappLink(whatsapp, `Hello, I just placed order ${id} on your website.`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-6 font-semibold text-white">
          <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
        </a>
        <Link href={`/track?order=${id}`} className="inline-flex h-12 items-center rounded-full bg-forest px-6 font-semibold text-ivory hover:bg-forest-deep">Track this order</Link>
        <Link href="/products" className="inline-flex h-12 items-center rounded-full border border-forest px-6 font-semibold text-forest hover:bg-sage-soft">Continue shopping</Link>
      </div>
    </div>
  );
}
