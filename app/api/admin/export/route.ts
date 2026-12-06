import { adminApiGuard } from "@/lib/server/admin-auth";
import { buildWorkbook } from "@/lib/server/excel";

export const maxDuration = 60;

export async function GET(req: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;
  const template = new URL(req.url).searchParams.get("template") === "1";
  const body = await buildWorkbook(template);
  const date = new Date().toISOString().slice(0, 10);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${template ? "vardhman-product-template" : `vardhman-catalogue-${date}`}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
