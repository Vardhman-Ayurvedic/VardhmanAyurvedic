import { inr } from "@/lib/site";
import { rowsToHtml } from "@/lib/server/email";

export function orderEmail(o: { id: string; customer_name: string; phone: string; email: string | null; address: string; city: string; state: string; pincode: string; payment_method: string; total: number; shipping: number; notes: string | null; items: { name: string; variant: string; price: number; quantity: number }[] }) {
  return rowsToHtml(`Order ${o.id}`, [
    ["Customer", o.customer_name],
    ["Phone", o.phone],
    ["Email", o.email],
    ["Address", `${o.address}, ${o.city}, ${o.state} ${o.pincode}`],
    ["Payment", o.payment_method === "cod" ? "Cash on Delivery" : "Paid online (Razorpay)"],
    ["Items", o.items.map((i) => `${i.quantity} x ${i.name} (${i.variant}) @ ${inr(i.price)}`).join("\n")],
    ["Shipping", inr(o.shipping)],
    ["Total", inr(o.total)],
    ["Notes", o.notes],
  ]);
}
