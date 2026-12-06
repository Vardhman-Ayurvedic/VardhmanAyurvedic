export type OrderStatus = "awaiting_payment" | "confirmed" | "paid" | "packed" | "shipped" | "delivered" | "cancelled";

export type OrderItem = { product_slug: string; variant_id?: string; name: string; variant: string; price: number; quantity: number };

export type OrderEvent = { status: string; note: string | null; created_at: string };

export type Order = {
  id: string;
  created_at: string;
  status: OrderStatus;
  payment_method: "cod" | "online";
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: OrderItem[];
};

export const ORDER_STATUSES: OrderStatus[] = ["awaiting_payment", "confirmed", "paid", "packed", "shipped", "delivered", "cancelled"];

export const statusLabel: Record<OrderStatus, string> = {
  awaiting_payment: "Awaiting payment",
  confirmed: "Confirmed",
  paid: "Paid",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const statusMessage: Record<OrderStatus, string> = {
  awaiting_payment: "We are waiting for your online payment to complete.",
  confirmed: "Your order is confirmed and will be packed shortly.",
  paid: "Payment received. Your order will be packed shortly.",
  packed: "Your order is packed and ready to be handed to the courier.",
  shipped: "Your order is on its way.",
  delivered: "Your order has been delivered. Thank you for shopping with us.",
  cancelled: "This order has been cancelled. Any amount paid online will be refunded.",
};

export const TIMELINE = ["Order placed", "Confirmed", "Packed", "Shipped", "Delivered"] as const;

// Index of the furthest timeline step reached for a status.
export function timelineStep(status: OrderStatus) {
  switch (status) {
    case "awaiting_payment":
      return 0;
    case "confirmed":
    case "paid":
      return 1;
    case "packed":
      return 2;
    case "shipped":
      return 3;
    case "delivered":
      return 4;
    default:
      return 0;
  }
}

export const formatDate = (d: string) =>
  new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export const lastTenDigits = (phone: string) => phone.replace(/\D/g, "").slice(-10);
