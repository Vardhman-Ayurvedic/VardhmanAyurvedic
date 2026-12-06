"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { ADMIN_COOKIE, adminToken, isAdmin, safeEqual } from "@/lib/server/admin-auth";
import { supabaseAdmin } from "@/lib/server/supabase";
import { emailOrderStatus } from "@/lib/server/customer-email";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/orders";
import { clean } from "@/lib/server/validate";

const ENQUIRY_STATUSES = ["new", "contacted", "closed"];
const REVIEW_STATUSES = ["pending", "approved", "rejected"];

export async function login(formData: FormData) {
  const pw = process.env.ADMIN_PASSWORD;
  const given = String(formData.get("password") ?? "");
  if (!pw || !safeEqual(given, pw)) {
    await new Promise((r) => setTimeout(r, 800));
    redirect("/admin/login?error=1");
  }
  (await cookies()).set(ADMIN_COOKIE, adminToken()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/" });
  redirect("/admin/login");
}

async function guard() {
  if (!(await isAdmin())) redirect("/admin/login");
  const db = supabaseAdmin();
  if (!db) throw new Error("Supabase is not configured");
  return db;
}

export async function setOrderStatus(formData: FormData) {
  const db = await guard();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) return;
  const note = clean(formData.get("note"), 300) || null;
  const { data: before } = await db.from("orders").select("status").eq("id", id).maybeSingle();
  if (!before || (before.status === status && !note)) return;
  const { data: order } = await db.from("orders").update({ status }).eq("id", id).select("*").single();
  await db.from("order_events").insert({ order_id: id, status, note });
  if (order && before.status !== status) await emailOrderStatus(order as Order);
  refresh();
}

export async function setEnquiryStatus(formData: FormData) {
  const db = await guard();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  if (!ENQUIRY_STATUSES.includes(status)) return;
  await db.from("enquiries").update({ status }).eq("id", id);
  refresh();
}

export async function setReviewStatus(formData: FormData) {
  const db = await guard();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  if (!REVIEW_STATUSES.includes(status)) return;
  await db.from("reviews").update({ status }).eq("id", id);
  updateTag("reviews");
}
