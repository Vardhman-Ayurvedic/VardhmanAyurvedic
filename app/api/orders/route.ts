import { priceCart } from "@/lib/pricing";
import { inr } from "@/lib/site";
import { getSiteContent } from "@/lib/content";
import { notifyStore } from "@/lib/server/email";
import { orderEmail } from "@/lib/server/order-email";
import { supabaseAdmin } from "@/lib/server/supabase";
import { bad, clean, isEmail, isPhone, isPincode } from "@/lib/server/validate";
import type { CartLine } from "@/lib/types";
import type { Order } from "@/lib/orders";
import { emailOrderPlaced } from "@/lib/server/customer-email";
import { currentUser } from "@/lib/supabase/server";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad("Invalid request");
  }

  const c = (body.customer ?? {}) as Record<string, unknown>;
  const customer = {
    name: clean(c.name, 120),
    phone: clean(c.phone, 20),
    email: clean(c.email, 160),
    address: clean(c.address, 400),
    city: clean(c.city, 80),
    state: clean(c.state, 80),
    pincode: clean(c.pincode, 6),
    notes: clean(c.notes, 500),
  };
  if (!customer.name || !customer.address || !customer.city || !customer.state) return bad("Please complete your delivery details");
  if (!isPhone(customer.phone)) return bad("Please enter a valid phone number");
  if (customer.email && !isEmail(customer.email)) return bad("Please enter a valid email");
  if (!isPincode(customer.pincode)) return bad("Please enter a valid 6-digit pincode");

  const { store } = await getSiteContent();
  const method = body.paymentMethod === "online" ? "online" : "cod";
  if (method === "cod" && !store.codAvailable) return bad("Cash on Delivery is not available");

  const lines = Array.isArray(body.lines) ? (body.lines as CartLine[]).slice(0, 50) : [];
  const cart = await priceCart(lines, store);
  if (cart.rejected.length) return bad(`Some items cannot be ordered: ${cart.rejected.map((r) => r.reason).join(", ")}`, 409);
  if (!cart.items.length) return bad("Your cart is empty");

  const { supabase: userDb, user } = await currentUser();
  if (!customer.email && user?.email) customer.email = user.email;

  const orderId = `VA${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

  let razorpay: { orderId: string; keyId: string; amount: number } | null = null;
  if (method === "online") {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret) return bad("Online payment is not available yet. Please choose Cash on Delivery.");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString("base64")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ amount: cart.total * 100, currency: "INR", receipt: orderId, notes: { site_order_id: orderId } }),
    });
    if (!res.ok) {
      console.error("Razorpay order failed", res.status, await res.text());
      return bad("Could not start the payment. Please try again or choose Cash on Delivery.", 502);
    }
    const rp = await res.json();
    razorpay = { orderId: rp.id, keyId, amount: rp.amount };
  }

  const record = {
    id: orderId,
    user_id: user?.id ?? null,
    status: method === "cod" ? "confirmed" : "awaiting_payment",
    payment_method: method,
    razorpay_order_id: razorpay?.orderId ?? null,
    customer_name: customer.name,
    phone: customer.phone,
    email: customer.email || null,
    address: customer.address,
    city: customer.city,
    state: customer.state,
    pincode: customer.pincode,
    notes: customer.notes || null,
    subtotal: cart.subtotal,
    shipping: cart.shipping,
    total: cart.total,
    items: cart.items.map((i) => ({ product_slug: i.productSlug, variant_id: i.variantId, name: i.name, variant: i.variant, price: i.price, quantity: i.quantity })),
  };

  const db = supabaseAdmin();
  if (db) {
    const { error } = await db.from("orders").insert(record);
    if (error) console.error("Order insert failed", error.message);
    else
      await db.from("order_events").insert({
        order_id: orderId,
        status: record.status,
        note: method === "cod" ? "Order placed with Cash on Delivery" : "Order placed, waiting for online payment",
      });
  }

  if (user && userDb) await rememberCustomer(userDb, user.id, customer, body.saveAddress === true);

  if (method === "cod") {
    const order = { ...record, created_at: new Date().toISOString() } as unknown as Order;
    await Promise.all([notifyStore(`New COD order ${orderId} (${inr(cart.total)})`, orderEmail(record)), emailOrderPlaced(order)]);
  }

  return Response.json({ ok: true, orderId, total: cart.total, razorpay });
}

type Customer = { name: string; phone: string; address: string; city: string; state: string; pincode: string };

// Saves the delivery address (unless already saved) and fills an empty profile, as the logged-in customer.
async function rememberCustomer(db: NonNullable<Awaited<ReturnType<typeof currentUser>>["supabase"]>, userId: string, c: Customer, saveAddress: boolean) {
  const { data: existing } = await db.from("addresses").select("address, pincode");
  const known = (existing ?? []).some((a) => a.address.trim().toLowerCase() === c.address.trim().toLowerCase() && a.pincode === c.pincode);
  if (saveAddress && !known) {
    await db.from("addresses").insert({
      user_id: userId,
      label: existing?.length ? "Other" : "Home",
      full_name: c.name,
      phone: c.phone,
      address: c.address,
      city: c.city,
      state: c.state,
      pincode: c.pincode,
      is_default: !existing?.length,
    });
  }
  const { data: profile } = await db.from("profiles").select("full_name, phone").eq("id", userId).maybeSingle();
  if (!profile?.full_name || !profile?.phone) {
    await db.from("profiles").upsert({ id: userId, full_name: profile?.full_name || c.name, phone: profile?.phone || c.phone, updated_at: new Date().toISOString() });
  }
}
