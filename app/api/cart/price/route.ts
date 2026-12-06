import { getSiteContent } from "@/lib/content";
import { priceCart } from "@/lib/pricing";
import type { CartLine } from "@/lib/types";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const lines = Array.isArray(body?.lines) ? (body.lines as CartLine[]) : [];
  const { store } = await getSiteContent();
  return Response.json(await priceCart(lines, store));
}
