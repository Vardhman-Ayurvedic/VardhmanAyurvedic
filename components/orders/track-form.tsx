"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { trackOrder, type TrackState } from "@/app/track/actions";
import { inputCls, labelCls } from "@/components/forms/enquiry-form";
import { OrderDetail } from "@/components/orders/order-detail";
import { useStore } from "@/components/site-context";

export function TrackForm() {
  const preset = useSearchParams().get("order") ?? "";
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, {});
  const { whatsapp } = useStore();

  return (
    <div className="space-y-8">
      <form action={action} className="card mx-auto grid max-w-2xl gap-4 p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-8">
        <label className="block">
          <span className={labelCls}>Order number</span>
          <input name="orderId" required defaultValue={state.orderId ?? preset} className={`${inputCls} uppercase`} placeholder="e.g. VAMXAO78D68EW" />
        </label>
        <label className="block">
          <span className={labelCls}>Mobile number</span>
          <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className={inputCls} placeholder="Used at checkout" />
        </label>
        <button disabled={pending} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest px-6 font-semibold text-ivory hover:bg-forest-deep disabled:opacity-60">
          <Search className="h-4 w-4" /> {pending ? "Finding..." : "Track"}
        </button>
        {state.error && <p className="text-sm text-rx sm:col-span-3">{state.error}</p>}
        <p className="text-xs text-muted sm:col-span-3">
          Have an account? <Link href="/account#orders" className="font-semibold text-forest underline">See all your orders</Link>
        </p>
      </form>
      {state.order && <OrderDetail order={state.order} events={state.events ?? []} whatsapp={whatsapp} />}
    </div>
  );
}
