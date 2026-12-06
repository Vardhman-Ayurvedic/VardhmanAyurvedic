"use client";

import { useActionState, useEffect } from "react";
import { saveAddress, type AddressState } from "@/app/account/actions";
import { inputCls, labelCls } from "@/components/forms/enquiry-form";
import { INDIAN_STATES } from "@/lib/states";

export type SavedAddress = {
  id: number;
  label: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
};

export function AddressForm({ address, onDone }: { address?: SavedAddress; onDone?: () => void }) {
  const [state, action, pending] = useActionState<AddressState, FormData>(saveAddress, {});

  useEffect(() => {
    if (state.ok) onDone?.();
  }, [state, onDone]);

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {address && <input type="hidden" name="id" value={address.id} />}
      <L label="Label"><input name="label" defaultValue={address?.label ?? "Home"} className={inputCls} placeholder="Home, Office, Parents" /></L>
      <L label="Full name"><input name="name" required defaultValue={address?.full_name} autoComplete="name" className={inputCls} /></L>
      <L label="Mobile number"><input name="phone" required type="tel" defaultValue={address?.phone} autoComplete="tel" className={inputCls} /></L>
      <L label="Pincode"><input name="pincode" required inputMode="numeric" maxLength={6} pattern="[1-9][0-9]{5}" defaultValue={address?.pincode} autoComplete="postal-code" className={inputCls} /></L>
      <L label="Address" className="sm:col-span-2"><textarea name="address" required rows={2} defaultValue={address?.address} autoComplete="street-address" className={`${inputCls} h-auto py-3`} placeholder="House / flat, street, area, landmark" /></L>
      <L label="City"><input name="city" required defaultValue={address?.city ?? "Vadodara"} autoComplete="address-level2" className={inputCls} /></L>
      <L label="State">
        <select name="state" required defaultValue={address?.state ?? "Gujarat"} className={inputCls}>
          {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </L>
      <label className="flex items-center gap-2.5 text-sm text-ink/80 sm:col-span-2">
        <input type="checkbox" name="isDefault" defaultChecked={address?.is_default} className="h-4 w-4 accent-forest" /> Make this my default address
      </label>
      {state.error && <p className="text-sm text-rx sm:col-span-2">{state.error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <button disabled={pending} className="h-11 rounded-full bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-deep disabled:opacity-60">
          {pending ? "Saving..." : "Save address"}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} className="h-11 rounded-full border border-line px-6 text-sm font-semibold text-forest hover:bg-sage-soft">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function L({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}
