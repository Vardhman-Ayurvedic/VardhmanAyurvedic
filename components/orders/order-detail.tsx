import Link from "next/link";
import { Check, MapPin, Package, Smartphone, XCircle } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { formatDate, statusLabel, statusMessage, TIMELINE, timelineStep, type Order, type OrderEvent } from "@/lib/orders";
import { inr, whatsappLink } from "@/lib/site";

export function StatusPill({ status }: { status: Order["status"] }) {
  const tone =
    status === "delivered"
      ? "bg-botanical text-ivory"
      : status === "cancelled"
        ? "bg-rx/10 text-rx"
        : status === "awaiting_payment"
          ? "bg-earth/15 text-earth-deep"
          : "bg-sage-soft text-forest";
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${tone}`}>{statusLabel[status]}</span>;
}

export function OrderDetail({ order, events, actions, whatsapp }: { order: Order; events: OrderEvent[]; actions?: React.ReactNode; whatsapp: string }) {
  const step = timelineStep(order.status);
  const cancelled = order.status === "cancelled";

  return (
    <div className="space-y-6">
      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">Order</p>
            <p className="font-serif text-3xl text-forest">{order.id}</p>
            <p className="mt-1 text-sm text-muted">Placed {formatDate(order.created_at)}</p>
          </div>
          <StatusPill status={order.status} />
        </div>
        <p className="mt-5 text-ink/80">{statusMessage[order.status]}</p>

        {cancelled ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-rx/5 p-4 text-sm text-rx">
            <XCircle className="h-5 w-5 shrink-0" /> This order was cancelled.
          </div>
        ) : (
          <ol className="mt-8 grid grid-cols-5 gap-1" aria-label="Order progress">
            {TIMELINE.map((label, i) => {
              const done = i <= step;
              return (
                <li key={label} className="relative flex flex-col items-center text-center">
                  {i > 0 && <span className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 ${i <= step ? "bg-botanical" : "bg-line"}`} aria-hidden />}
                  <span className={`relative z-10 grid h-8 w-8 place-items-center rounded-full border-2 ${done ? "border-botanical bg-botanical text-ivory" : "border-line bg-white text-muted"}`}>
                    {done ? <Check className="h-4 w-4" /> : <span className="text-xs font-semibold">{i + 1}</span>}
                  </span>
                  <span className={`mt-2 text-[0.7rem] font-semibold leading-tight sm:text-xs ${done ? "text-forest" : "text-muted"}`}>{label}</span>
                </li>
              );
            })}
          </ol>
        )}
        {actions && <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">{actions}</div>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6 sm:p-8">
          <p className="font-serif text-xl text-forest">Items</p>
          <ul className="mt-4 divide-y divide-line">
            {order.items.map((i) => (
              <li key={`${i.product_slug}-${i.variant}`} className="flex justify-between gap-4 py-3 text-sm">
                <span>
                  <Link href={`/products/${i.product_slug}`} className="font-semibold text-forest hover:underline">{i.name}</Link>
                  <span className="block text-xs text-muted">{i.variant} · {i.quantity} x {inr(i.price)}</span>
                </span>
                <span className="font-semibold text-forest">{inr(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.shipping ? inr(order.shipping) : "Free"}</dd></div>
            <div className="flex justify-between text-base"><dt className="font-semibold text-forest">Total</dt><dd className="font-serif text-xl text-forest">{inr(order.total)}</dd></div>
          </dl>
        </div>

        <div className="space-y-6">
          <div className="card p-6 text-sm">
            <p className="flex items-center gap-2 font-serif text-xl text-forest"><MapPin className="h-5 w-5 text-botanical" />Delivery address</p>
            <p className="mt-3 leading-relaxed text-ink/80">{order.customer_name}<br />{order.address}<br />{order.city}, {order.state} {order.pincode}<br />{order.phone}</p>
            <p className="mt-4 flex items-center gap-2 text-muted">
              {order.payment_method === "cod" ? <Package className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />}
              {order.payment_method === "cod" ? "Cash on Delivery" : "Paid online"}
            </p>
          </div>

          {events.length > 0 && (
            <div className="card p-6 text-sm">
              <p className="font-serif text-xl text-forest">Updates</p>
              <ol className="mt-4 space-y-4 border-l-2 border-sage pl-5">
                {[...events].reverse().map((e, i) => (
                  <li key={`${e.created_at}-${i}`} className="relative">
                    <span className="absolute -left-[1.6rem] top-1 h-3 w-3 rounded-full border-2 border-ivory-soft bg-botanical" />
                    <p className="font-semibold text-forest">{statusLabel[e.status as Order["status"]] ?? e.status}</p>
                    {e.note && <p className="text-muted">{e.note}</p>}
                    <p className="text-xs text-muted">{formatDate(e.created_at)}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <a href={whatsappLink(whatsapp, `Hello, I have a question about my order ${order.id}.`)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white">
            <WhatsAppIcon className="h-4 w-4" /> Need help with this order?
          </a>
        </div>
      </div>
    </div>
  );
}
