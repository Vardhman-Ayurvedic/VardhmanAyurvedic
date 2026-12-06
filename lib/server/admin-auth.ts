import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "va_admin";

export function adminToken() {
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? createHmac("sha256", pw).update("vardhman-admin-v1").digest("hex") : null;
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function isAdmin() {
  const token = adminToken();
  if (!token) return false;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(value && safeEqual(value, token));
}

// Every admin page and admin API calls this before touching data.
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function adminApiGuard() {
  return (await isAdmin()) ? null : Response.json({ error: "Not logged in" }, { status: 401 });
}
