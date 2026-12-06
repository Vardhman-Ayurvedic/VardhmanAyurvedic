"use client";

import { useState } from "react";
import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { deleteAddress, makeDefaultAddress } from "@/app/account/actions";
import { AddressForm, type SavedAddress } from "@/components/account/address-form";

export function AddressBook({ addresses }: { addresses: SavedAddress[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(addresses.length ? null : "new");

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {addresses.map((a) =>
          editing === a.id ? (
            <div key={a.id} className="card p-6 md:col-span-2">
              <AddressForm address={a} onDone={() => setEditing(null)} />
            </div>
          ) : (
            <div key={a.id} className={`card p-5 text-sm ${a.is_default ? "ring-2 ring-botanical/40" : ""}`}>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-semibold text-forest"><MapPin className="h-4 w-4 text-botanical" />{a.label}</p>
                {a.is_default && <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-forest">Default</span>}
              </div>
              <p className="mt-2 leading-relaxed text-ink/80">{a.full_name}<br />{a.address}<br />{a.city}, {a.state} {a.pincode}<br />{a.phone}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => setEditing(a.id)} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-forest hover:bg-sage-soft"><Pencil className="h-3.5 w-3.5" />Edit</button>
                {!a.is_default && (
                  <form action={makeDefaultAddress}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-forest hover:bg-sage-soft"><Star className="h-3.5 w-3.5" />Make default</button>
                  </form>
                )}
                <form action={deleteAddress}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-rx hover:bg-rx/5"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                </form>
              </div>
            </div>
          ),
        )}
      </div>
      {editing === "new" ? (
        <div className="card p-6">
          <p className="mb-5 font-serif text-xl text-forest">New address</p>
          <AddressForm onDone={addresses.length ? () => setEditing(null) : undefined} />
        </div>
      ) : (
        <button type="button" onClick={() => setEditing("new")} className="inline-flex h-11 items-center gap-2 rounded-full border border-dashed border-forest/40 px-5 text-sm font-semibold text-forest hover:bg-sage-soft">
          <Plus className="h-4 w-4" /> Add a new address
        </button>
      )}
    </div>
  );
}
