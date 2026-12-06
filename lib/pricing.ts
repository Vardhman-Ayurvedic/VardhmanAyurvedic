import { getProduct } from "@/lib/catalogue";
import type { CartLine } from "@/lib/types";

export type PricedLine = {
  productSlug: string;
  variantId: string;
  name: string;
  image: string | null;
  variant: string;
  price: number;
  mrp: number;
  quantity: number;
  lineTotal: number;
  lineMrp: number;
};

export type PricedCart = {
  items: PricedLine[];
  rejected: { variantId: string; reason: string }[];
  subtotal: number;
  savings: number;
  shipping: number;
  total: number;
};

// Single source of truth for cart maths, always on the server with live prices and stock.
export async function priceCart(lines: CartLine[], rules: { freeShippingAbove: number; shippingFee: number }): Promise<PricedCart> {
  const items: PricedLine[] = [];
  const rejected: PricedCart["rejected"] = [];

  for (const line of lines.slice(0, 50)) {
    const product = await getProduct(String(line.productSlug));
    const variant = product?.variants.find((v) => v.id === line.variantId);
    const quantity = Math.floor(Number(line.quantity));
    if (!product || !variant) rejected.push({ variantId: line.variantId, reason: "Item no longer available" });
    else if (!product.purchasable) rejected.push({ variantId: line.variantId, reason: "Prescription items cannot be ordered online" });
    else if (!variant.inStock) rejected.push({ variantId: line.variantId, reason: `${product.name} (${variant.label}) is out of stock` });
    else if (!(quantity >= 1 && quantity <= 20)) rejected.push({ variantId: line.variantId, reason: "Invalid quantity" });
    else
      items.push({
        productSlug: product.slug,
        variantId: variant.id,
        name: product.name,
        image: product.images[0] ?? null,
        variant: variant.label,
        price: variant.price,
        mrp: variant.mrp,
        quantity,
        lineTotal: variant.price * quantity,
        lineMrp: variant.mrp * quantity,
      });
  }

  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const mrpTotal = items.reduce((s, i) => s + i.lineMrp, 0);
  const shipping = subtotal === 0 || subtotal >= rules.freeShippingAbove ? 0 : rules.shippingFee;
  return { items, rejected, subtotal, savings: mrpTotal - subtotal, shipping, total: subtotal + shipping };
}
