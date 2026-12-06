import { statusLabel, statusMessage, type Order } from "@/lib/orders";
import { esc, sendEmail } from "@/lib/server/email";
import { inr, site } from "@/lib/site";
import { getSiteContent } from "@/lib/content";

function orderHtml(order: Order, headline: string, message: string, phone: string) {
  const track = `${site.url}/track?order=${encodeURIComponent(order.id)}`;
  const items = order.items
    .map((i) => `<tr><td style="padding:6px 0">${esc(i.name)} <span style="color:#5d6a64">(${esc(i.variant)}) x ${i.quantity}</span></td><td style="padding:6px 0;text-align:right">${inr(i.price * i.quantity)}</td></tr>`)
    .join("");
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#1f2a26">
  <img src="${site.url}/logo.png" width="72" height="72" alt="${esc(site.name)}" style="display:block;width:72px;height:72px;border-radius:50%;margin:0 0 12px" />
  <h2 style="color:#164e41;margin:0">${esc(site.name)}</h2>
  <p style="font-size:20px;margin:24px 0 4px;color:#164e41"><strong>${esc(headline)}</strong></p>
  <p style="margin:0 0 16px;color:#5d6a64">${esc(message)}</p>
  <p style="margin:0 0 16px">Order <strong>${esc(order.id)}</strong> · Status: <strong>${esc(statusLabel[order.status])}</strong></p>
  <table style="width:100%;border-collapse:collapse;border-top:1px solid #e4dccd;border-bottom:1px solid #e4dccd">${items}
  <tr><td style="padding:8px 0;color:#5d6a64">Delivery</td><td style="padding:8px 0;text-align:right">${order.shipping ? inr(order.shipping) : "Free"}</td></tr>
  <tr><td style="padding:8px 0"><strong>Total</strong></td><td style="padding:8px 0;text-align:right"><strong>${inr(order.total)}</strong></td></tr></table>
  <p style="margin:16px 0;color:#5d6a64">Delivering to ${esc(order.customer_name)}, ${esc(order.address)}, ${esc(order.city)}, ${esc(order.state)} ${esc(order.pincode)}</p>
  <p style="margin:24px 0"><a href="${track}" style="background:#164e41;color:#f4ebdd;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">Track your order</a></p>
  <p style="color:#5d6a64;font-size:13px">Questions? Reply to this email or WhatsApp us on ${esc(phone)}.</p>
</div>`;
}

export async function emailOrderPlaced(order: Order) {
  if (!order.email) return false;
  const { store } = await getSiteContent();
  return sendEmail([order.email], `Order ${order.id} received | ${site.name}`, orderHtml(order, "Thank you for your order", statusMessage[order.status], store.phone), { replyTo: process.env.NOTIFY_EMAIL });
}

export async function emailOrderStatus(order: Order) {
  if (!order.email) return false;
  const { store } = await getSiteContent();
  return sendEmail(
    [order.email],
    `Order ${order.id}: ${statusLabel[order.status]} | ${site.name}`,
    orderHtml(order, `Your order is ${statusLabel[order.status].toLowerCase()}`, statusMessage[order.status], store.phone),
    { replyTo: process.env.NOTIFY_EMAIL },
  );
}
