"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/site";
import { useStore } from "@/components/site-context";

export type EnquiryKind = "product" | "wholesale" | "retail" | "general";

type Props = {
  kind: EnquiryKind;
  product?: { slug: string; name: string; company: string; prescription: boolean };
  submitLabel?: string;
};

type Status = { state: "idle" | "sending" | "ok" | "error"; message?: string; delivered?: boolean };

export const inputCls =
  "h-12 w-full rounded-2xl border border-line bg-white px-4 text-sm outline-none transition placeholder:text-muted/70 focus:border-botanical";
export const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest";

export function EnquiryForm({ kind, product, submitLabel }: Props) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const store = useStore();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("kind", kind);
    if (product) {
      data.set("productSlug", product.slug);
      data.set("productName", product.name);
    }
    const file = data.get("prescription");
    if (file instanceof File && file.size > 5 * 1024 * 1024) {
      setStatus({ state: "error", message: "Prescription file must be under 5 MB." });
      return;
    }
    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/enquiry", { method: "POST", body: data });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong");
      form.reset();
      setStatus({ state: "ok", delivered: json.delivered });
    } catch (err) {
      setStatus({ state: "error", message: err instanceof Error ? err.message : "Something went wrong" });
    }
  }

  if (status.state === "ok") {
    return (
      <div className="rounded-3xl border border-botanical/30 bg-sage-soft/60 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-botanical" />
        <p className="mt-3 font-serif text-2xl text-forest">Thank you, we have your enquiry</p>
        <p className="mt-2 text-sm text-muted">
          {status.delivered
            ? "Our team will get back to you shortly on the phone number you shared."
            : "The website's enquiry inbox is not connected yet, so please also message us on WhatsApp to be sure we see it."}
        </p>
        {!status.delivered && (
          <a href={whatsappLink(store.whatsapp, product ? `Hello, I sent an enquiry about ${product.name}.` : "Hello, I sent an enquiry on your website.")} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white">
            <WhatsAppIcon className="h-4 w-4" /> Message on WhatsApp
          </a>
        )}
        <button type="button" onClick={() => setStatus({ state: "idle" })} className="mt-4 block w-full text-xs font-semibold text-earth-deep underline">
          Send another enquiry
        </button>
      </div>
    );
  }

  const isWholesale = kind === "wholesale";

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate={false}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {isWholesale && (
        <Field label="Business name" className="sm:col-span-2">
          <input name="businessName" required className={inputCls} placeholder="Shop, pharmacy or company name" />
        </Field>
      )}
      <Field label={isWholesale ? "Contact person" : "Your name"}>
        <input name="name" required autoComplete="name" className={inputCls} placeholder="Full name" />
      </Field>
      <Field label="Phone / WhatsApp">
        <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9 +\-]{10,16}" className={inputCls} placeholder="10-digit mobile number" />
      </Field>
      <Field label={isWholesale ? "Email" : "Email (optional)"}>
        <input name="email" type="email" required={isWholesale} autoComplete="email" className={inputCls} placeholder="you@example.com" />
      </Field>
      {isWholesale ? (
        <Field label="City">
          <input name="city" required className={inputCls} placeholder="City" />
        </Field>
      ) : (
        <Field label="Looking to buy">
          <select name="buyerType" className={inputCls} defaultValue={kind === "product" ? "retail" : kind}>
            <option value="retail">For personal use</option>
            <option value="wholesale">Wholesale / bulk</option>
          </select>
        </Field>
      )}

      {(kind === "retail" || kind === "general") && (
        <Field label={kind === "retail" ? "Product you are looking for" : "Subject"} className="sm:col-span-2">
          <input name="productName" required={kind === "retail"} className={inputCls} placeholder={kind === "retail" ? "Product or brand name" : "How can we help?"} />
        </Field>
      )}
      {isWholesale && (
        <>
          <Field label="Products required" className="sm:col-span-2">
            <textarea name="requirements" required rows={3} className={`${inputCls} h-auto py-3`} placeholder="Product names, brands or categories" />
          </Field>
          <Field label="Approximate quantity">
            <input name="quantity" className={inputCls} placeholder="e.g. 50 units per month" />
          </Field>
          <Field label="GST number (optional)">
            <input name="gst" className={inputCls} placeholder="GSTIN" />
          </Field>
        </>
      )}
      {kind === "product" && (
        <Field label="Quantity">
          <input name="quantity" className={inputCls} placeholder="e.g. 2 packs" />
        </Field>
      )}
      {product?.prescription && (
        <Field label="Prescription (image or PDF)">
          <input name="prescription" type="file" accept="image/*,application/pdf" required className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-sage-soft file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-forest" />
        </Field>
      )}

      <Field label="Message" className="sm:col-span-2">
        <textarea name="message" rows={4} required={kind === "general"} className={`${inputCls} h-auto py-3`} placeholder="Anything else we should know" />
      </Field>

      <label className="flex items-start gap-2.5 text-xs text-muted sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-forest" />
        I agree to be contacted by Vardhman Ayurvedic on phone, WhatsApp or email about this enquiry.
      </label>

      {status.state === "error" && <p className="text-sm font-medium text-rx sm:col-span-2">{status.message}</p>}

      <button type="submit" disabled={status.state === "sending"} className="h-12 rounded-full bg-forest px-8 font-semibold text-ivory transition hover:bg-forest-deep disabled:opacity-60 sm:col-span-2 sm:w-fit">
        {status.state === "sending" ? "Sending..." : (submitLabel ?? "Submit enquiry")}
      </button>
    </form>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}
