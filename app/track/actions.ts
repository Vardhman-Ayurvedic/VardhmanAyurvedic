"use server";

import { lastTenDigits, type Order, type OrderEvent } from "@/lib/orders";
import { supabaseAdmin } from "@/lib/server/supabase";
import { clean } from "@/lib/server/validate";

export type TrackState = { order?: Order; events?: OrderEvent[]; error?: string; orderId?: string };

// Guests prove ownership with the order number plus the phone number used at checkout.
export async function trackOrder(_: TrackState, formData: FormData): Promise<TrackState> {
  const orderId = clean(formData.get("orderId"), 40).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const phone = lastTenDigits(clean(formData.get("phone"), 20));
  if (!orderId || phone.length !== 10) return { error: "Enter your order number and the 10-digit mobile number used for the order", orderId };

  const db = supabaseAdmin();
  if (!db) return { error: "Online order tracking is not available yet. Please WhatsApp us with your order number.", orderId };

  const { data: order } = await db.from("orders").select("*").eq("id", orderId).maybeSingle();
  await new Promise((r) => setTimeout(r, 300));
  if (!order || lastTenDigits(order.phone) !== phone) return { error: "We could not find an order with those details", orderId };

  const { data: events } = await db.from("order_events").select("status, note, created_at").eq("order_id", orderId).order("created_at");
  return { order: order as Order, events: (events ?? []) as OrderEvent[], orderId };
}
