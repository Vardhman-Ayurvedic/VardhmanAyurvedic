"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { currentUser, supabaseForUser } from "@/lib/supabase/server";
import { clean, isEmail, isPhone, isPincode } from "@/lib/server/validate";

export type LoginState = { step: "email" | "code"; email?: string; error?: string; next?: string };

// Only allow redirects back into this site after login.
const safeNext = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/account";
};

export async function sendLoginCode(_: LoginState, formData: FormData): Promise<LoginState> {
  const email = clean(formData.get("email"), 160).toLowerCase();
  const next = safeNext(formData.get("next"));
  if (!isEmail(email)) return { step: "email", error: "Please enter a valid email address", next };
  const supabase = await supabaseForUser();
  if (!supabase) return { step: "email", error: "Customer accounts are not set up yet", next };

  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) {
    const wait = /rate|seconds|security/i.test(error.message);
    return { step: "email", error: wait ? "Please wait a minute before requesting another code" : "We could not send the code. Please try again.", next };
  }
  return { step: "code", email, next };
}

export async function verifyLoginCode(_: LoginState, formData: FormData): Promise<LoginState> {
  const email = clean(formData.get("email"), 160).toLowerCase();
  const token = clean(formData.get("code"), 10).replace(/\D/g, "");
  const next = safeNext(formData.get("next"));
  // Supabase can be set to send 6 to 10 digit codes; accept whatever length arrives.
  if (token.length < 6 || token.length > 10) return { step: "code", email, error: "Enter the code from the email", next };
  const supabase = await supabaseForUser();
  if (!supabase) return { step: "email", error: "Customer accounts are not set up yet", next };

  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) return { step: "code", email, error: "That code is incorrect or has expired", next };
  redirect(next);
}

export async function logout() {
  const supabase = await supabaseForUser();
  await supabase?.auth.signOut();
  redirect("/account");
}

async function requireUser() {
  const { supabase, user } = await currentUser();
  if (!supabase || !user) redirect("/account");
  return { supabase, user };
}

export async function updateProfile(formData: FormData) {
  const { supabase, user } = await requireUser();
  const phone = clean(formData.get("phone"), 20);
  await supabase
    .from("profiles")
    .upsert({ id: user.id, full_name: clean(formData.get("fullName"), 120) || null, phone: phone && isPhone(phone) ? phone : null, updated_at: new Date().toISOString() });
  refresh();
}

export type AddressState = { ok?: boolean; error?: string };

export async function saveAddress(_: AddressState, formData: FormData): Promise<AddressState> {
  const { supabase, user } = await requireUser();
  const a = {
    label: clean(formData.get("label"), 30) || "Home",
    full_name: clean(formData.get("name"), 120),
    phone: clean(formData.get("phone"), 20),
    address: clean(formData.get("address"), 400),
    city: clean(formData.get("city"), 80),
    state: clean(formData.get("state"), 80),
    pincode: clean(formData.get("pincode"), 6),
  };
  if (!a.full_name || !a.address || !a.city || !a.state) return { error: "Please fill in all address fields" };
  if (!isPhone(a.phone)) return { error: "Please enter a valid phone number" };
  if (!isPincode(a.pincode)) return { error: "Please enter a valid 6-digit pincode" };

  const { count } = await supabase.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  const makeDefault = formData.get("isDefault") === "on" || !count;
  if (makeDefault) await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);

  const id = Number(formData.get("id"));
  const { error } = id
    ? await supabase.from("addresses").update({ ...a, ...(makeDefault && { is_default: true }) }).eq("id", id)
    : await supabase.from("addresses").insert({ ...a, user_id: user.id, is_default: makeDefault });
  if (error) return { error: "Could not save the address. Please try again." };
  refresh();
  return { ok: true };
}

export async function deleteAddress(formData: FormData) {
  const { supabase } = await requireUser();
  await supabase.from("addresses").delete().eq("id", Number(formData.get("id")));
  refresh();
}

export async function makeDefaultAddress(formData: FormData) {
  const { supabase, user } = await requireUser();
  await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  await supabase.from("addresses").update({ is_default: true }).eq("id", Number(formData.get("id")));
  refresh();
}
