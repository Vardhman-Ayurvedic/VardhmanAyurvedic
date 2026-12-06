"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, MapPin, Package, Plus, Smartphone, UserRound } from "lucide-react";
import { useCart } from "@/components/cart-context";
import { OrderSummary } from "@/components/commerce/order-summary";
import { inputCls, labelCls } from "@/components/forms/enquiry-form";
import { usePricedCart } from "@/components/commerce/use-priced-cart";
import { useStore } from "@/components/site-context";
import { inr, site } from "@/lib/site";
import { INDIAN_STATES } from "@/lib/states";
import type { SavedAddress } from "@/components/account/address-form";

export type CheckoutAccount = { email: string; name: string; phone: string; addresses: SavedAddress[] } | null;



type RazorpayHandlerResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (event: string, cb: () => void) => void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function CheckoutForm({ onlineEnabled, account }: { onlineEnabled: boolean; account: CheckoutAccount }) {
  const saved = account?.addresses ?? [];
  const [addressChoice, setAddressChoice] = useState<number | "new">(saved.find((a) => a.is_default)?.id ?? saved[0]?.id ?? "new");
  const chosen = saved.find((a) => a.id === addressChoice);
  const { clear } = useCart();
  const { lines, ready, cart } = usePricedCart();
  const store = useStore();
  const router = useRouter();
  const [method, setMethod] = useState<"cod" | "online">(onlineEnabled ? "online" : "cod");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!ready || !cart) return <div className="card h-96 animate-pulse" />;
  if (!cart.items.length) {
    return (
      <div className="card mx-auto max-w-xl p-12 text-center">
        <p className="font-serif text-3xl text-forest">Nothing to check out yet</p>
        <Link href="/products" className="mt-6 inline-flex h-12 items-center rounded-full bg-forest px-7 font-semibold text-ivory">Browse products</Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const data = new FormData(e.currentTarget);
    const saveAddress = data.get("saveAddress") === "on";
    data.delete("saveAddress");
    data.delete("payment");
    data.delete("addressChoice");
    const customer = Object.fromEntries(data);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer, lines, paymentMethod: method, saveAddress }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not place the order");

      if (json.razorpay) {
        if (!(await loadRazorpay()) || !window.Razorpay) throw new Error("Could not load the payment window. Check your connection and try again.");
        const rz = new window.Razorpay({
          key: json.razorpay.keyId,
          amount: json.razorpay.amount,
          currency: "INR",
          name: site.name,
          description: `Order ${json.orderId}`,
          order_id: json.razorpay.orderId,
          prefill: { name: customer.name, contact: customer.phone, email: customer.email },
          theme: { color: "#164e41" },
          handler: async (r: RazorpayHandlerResponse) => {
            const v = await fetch("/api/orders/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: json.orderId, ...r }),
            });
            if (v.ok) {
              clear();
              router.push(`/order-confirmed?id=${json.orderId}&paid=1`);
            } else {
              setError("Payment received but verification failed. Please contact us with your order number " + json.orderId);
              setBusy(false);
            }
          },
          modal: { ondismiss: () => setBusy(false) },
        });
        rz.open();
        return;
      }

      clear();
      router.push(`/order-confirmed?id=${json.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-8">
        <fieldset className="card p-6 sm:p-8">
          <legend className="sr-only">Delivery details</legend>
          <p className="font-serif text-2xl text-forest">Delivery details</p>
          {account ? (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted"><UserRound className="h-4 w-4" />Logged in as {account.email}</p>
          ) : (
            <p className="mt-3 rounded-2xl bg-sage-soft/60 px-4 py-3 text-sm text-forest">
              <Link href="/account?next=/checkout" className="font-semibold underline">Log in</Link> to use your saved addresses and see this order in your account later.
            </p>
          )}

          {saved.length > 0 && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {saved.map((a) => (
                <label key={a.id} className={`flex cursor-pointer gap-3 rounded-2xl border p-4 text-sm transition ${addressChoice === a.id ? "border-forest bg-sage-soft/50" : "border-line bg-white hover:border-forest"}`}>
                  <input type="radio" name="addressChoice" checked={addressChoice === a.id} onChange={() => setAddressChoice(a.id)} className="mt-1 accent-forest" />
                  <span>
                    <span className="flex items-center gap-1.5 font-semibold text-forest"><MapPin className="h-3.5 w-3.5" />{a.label}{a.is_default ? " · Default" : ""}</span>
                    <span className="mt-1 block text-ink/75">{a.full_name}, {a.address}, {a.city} {a.pincode}</span>
                    <span className="block text-muted">{a.phone}</span>
                  </span>
                </label>
              ))}
              <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed p-4 text-sm font-semibold text-forest transition ${addressChoice === "new" ? "border-forest bg-sage-soft/50" : "border-line hover:border-forest"}`}>
                <input type="radio" name="addressChoice" checked={addressChoice === "new"} onChange={() => setAddressChoice("new")} className="accent-forest" />
                <Plus className="h-4 w-4" /> Deliver to a new address
              </label>
            </div>
          )}

          {chosen ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="name" value={chosen.full_name} />
              <input type="hidden" name="phone" value={chosen.phone} />
              <input type="hidden" name="address" value={chosen.address} />
              <input type="hidden" name="city" value={chosen.city} />
              <input type="hidden" name="state" value={chosen.state} />
              <input type="hidden" name="pincode" value={chosen.pincode} />
              <F label="Email (for order updates)" className="sm:col-span-2"><input name="email" type="email" autoComplete="email" defaultValue={account?.email} className={inputCls} /></F>
              <F label="Order notes (optional)" className="sm:col-span-2"><input name="notes" className={inputCls} placeholder="Delivery instructions, preferred time" /></F>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <F label="Full name"><input name="name" required autoComplete="name" defaultValue={account?.name} className={inputCls} /></F>
              <F label="Mobile number"><input name="phone" required type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9 +\-]{10,16}" defaultValue={account?.phone} className={inputCls} /></F>
              <F label="Email (for order updates)" className="sm:col-span-2"><input name="email" type="email" autoComplete="email" defaultValue={account?.email} className={inputCls} /></F>
              <F label="Address" className="sm:col-span-2"><textarea name="address" required rows={2} autoComplete="street-address" className={`${inputCls} h-auto py-3`} placeholder="House / flat, street, area, landmark" /></F>
              <F label="City"><input name="city" required autoComplete="address-level2" defaultValue={site.city} className={inputCls} /></F>
              <F label="Pincode"><input name="pincode" required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete="postal-code" className={inputCls} /></F>
              <F label="State" className="sm:col-span-2">
                <select name="state" required defaultValue={site.state} className={inputCls}>
                  {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </F>
              <F label="Order notes (optional)" className="sm:col-span-2"><input name="notes" className={inputCls} placeholder="Delivery instructions, preferred time" /></F>
              {account && (
                <label className="flex items-center gap-2.5 text-sm text-ink/80 sm:col-span-2">
                  <input type="checkbox" name="saveAddress" defaultChecked className="h-4 w-4 accent-forest" /> Save this address to my account
                </label>
              )}
            </div>
          )}
        </fieldset>

        <fieldset className="card p-6 sm:p-8">
          <legend className="sr-only">Payment</legend>
          <p className="font-serif text-2xl text-forest">Payment</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <PayOption checked={method === "online"} disabled={!onlineEnabled} onSelect={() => setMethod("online")} icon={<Smartphone className="h-5 w-5" />} title="Pay online" sub={onlineEnabled ? "UPI, cards, netbanking via Razorpay" : "Coming soon"} />
            {store.codAvailable && <PayOption checked={method === "cod"} onSelect={() => setMethod("cod")} icon={<Package className="h-5 w-5" />} title="Cash on Delivery" sub="Pay when your order arrives" />}
          </div>
        </fieldset>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <OrderSummary subtotal={cart.subtotal} savings={cart.savings} shipping={cart.shipping} total={cart.total}>
          <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            {cart.items.map((i) => (
              <li key={i.variantId} className="flex justify-between gap-3 text-muted">
                <span>{i.quantity} x {i.name} <span className="text-xs">({i.variant})</span></span>
                <span className="shrink-0">{inr(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          {cart.rejected.length > 0 && (
            <p className="mt-4 rounded-2xl bg-rx/10 p-3 text-sm text-rx">
              Some items in your cart are unavailable. <Link href="/cart" className="font-semibold underline">Review your cart</Link>.
            </p>
          )}
          {error && <p className="mt-4 rounded-2xl bg-rx/10 p-3 text-sm text-rx">{error}</p>}
          <button type="submit" disabled={busy} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest font-semibold text-ivory hover:bg-forest-deep disabled:opacity-60">
            <Lock className="h-4 w-4" />
            {busy ? "Placing order..." : method === "online" ? `Pay ${inr(cart.total)}` : "Place order"}
          </button>
          <p className="mt-3 text-center text-xs text-muted">Prescription medicines are not sold through online checkout.</p>
        </OrderSummary>
      </div>
    </form>
  );
}

function F({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}

function PayOption({ checked, disabled, onSelect, icon, title, sub }: { checked: boolean; disabled?: boolean; onSelect: () => void; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${checked ? "border-forest bg-sage-soft/60" : "border-line bg-white"} ${disabled ? "cursor-not-allowed opacity-50" : "hover:border-forest"}`}>
      <input type="radio" name="payment" checked={checked} disabled={disabled} onChange={onSelect} className="mt-1 accent-forest" />
      <span className="text-forest">{icon}</span>
      <span>
        <span className="block font-semibold text-forest">{title}</span>
        <span className="block text-xs text-muted">{sub}</span>
      </span>
    </label>
  );
}
