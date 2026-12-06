import { createHmac, timingSafeEqual } from "node:crypto";
import { inr } from "@/lib/site";
import { notifyStore, rowsToHtml } from "@/lib/server/email";
import { orderEmail } from "@/lib/server/order-email";
import { emailOrderStatus } from "@/lib/server/customer-email";
import type { Order } from "@/lib/orders";
import { supabaseAdmin } from "@/lib/server/supabase";
import { bad, clean } from "@/lib/server/validate";

export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return bad("Online payment is not configured", 503);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad("Invalid request");
  }
  const orderId = clean(body.orderId, 40);
  const rpOrder = clean(body.razorpay_order_id, 60);
  const rpPayment = clean(body.razorpay_payment_id, 60);
  const signature = clean(body.razorpay_signature, 128);
  if (!orderId || !rpOrder || !rpPayment || !signature) return bad("Missing payment details");

  const expected = createHmac("sha256", secret).update(`${rpOrder}|${rpPayment}`).digest("hex");
  const ok = expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  if (!ok) return bad("Payment verification failed", 400);

  const db = supabaseAdmin();
  if (db) {
    const { data, error } = await db
      .from("orders")
      .update({ status: "paid", razorpay_payment_id: rpPayment })
      .eq("id", orderId)
      .eq("razorpay_order_id", rpOrder)
      .select("*")
      .single();
    if (error) console.error("Order update failed", error.message);
    if (data) {
      await db.from("order_events").insert({ order_id: orderId, status: "paid", note: "Online payment received" });
      await Promise.all([notifyStore(`Paid order ${orderId} (${inr(data.total)})`, orderEmail(data)), emailOrderStatus(data as Order)]);
      return Response.json({ ok: true, orderId });
    }
  }

  await notifyStore(
    `Paid order ${orderId}`,
    rowsToHtml(`Payment received for ${orderId}`, [
      ["Razorpay payment", rpPayment],
      ["Razorpay order", rpOrder],
      ["Note", "Order details were not saved because the database is not connected. Check the Razorpay dashboard."],
    ]),
  );

  return Response.json({ ok: true, orderId });
}
