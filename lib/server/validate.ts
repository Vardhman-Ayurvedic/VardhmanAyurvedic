export const clean = (v: FormDataEntryValue | unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export const isPhone = (v: string) => /^[0-9 +-]{10,16}$/.test(v) && v.replace(/\D/g, "").length >= 10;
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPincode = (v: string) => /^[1-9][0-9]{5}$/.test(v);

export function bad(error: string, status = 400) {
  return Response.json({ error }, { status });
}
