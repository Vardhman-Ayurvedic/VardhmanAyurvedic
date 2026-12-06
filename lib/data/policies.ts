import type { StoreInfo } from "@/lib/content";
import { site } from "@/lib/site";

export const policies = [
  { slug: "privacy", title: "Privacy Policy" },
  { slug: "terms", title: "Terms & Conditions" },
  { slug: "shipping", title: "Shipping Policy" },
  { slug: "returns", title: "Returns & Refunds" },
];

// DRAFT policy text. Must be reviewed by the business and a legal advisor before launch.
export const buildPolicies = (store: StoreInfo) => [
  {
    slug: "privacy",
    title: "Privacy Policy",
    sections: [
      ["What we collect", "When you place an order, send an enquiry or write a review, we collect the details you enter: name, phone number, email, delivery address and, for prescription enquiries, the prescription you upload. Payments are processed by Razorpay; we never see or store your card or UPI details."],
      ["How we use it", "We use your details only to process orders, answer enquiries, deliver products, publish reviews you have agreed to share, and contact you about your order on call, WhatsApp or email."],
      ["Prescriptions", "Prescriptions are stored privately, are visible only to authorised staff, and are used only to verify and fulfil your request."],
      ["Sharing", "We share delivery details with our courier partners and payment details with Razorpay. We do not sell your data."],
      ["Your choices", `To see, correct or delete your data, contact us at ${store.email} or ${store.phone}.`],
    ],
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    sections: [
      ["About us", `This website is operated by ${site.name}, ${store.address}.`],
      ["Products and information", "Product information is provided by manufacturers and is for general reference. It is not medical advice. Consult a qualified practitioner before using any medicine."],
      ["Prescription medicines", "Prescription medicines are not sold through online checkout. They are supplied only against a valid prescription and as permitted by applicable law."],
      ["Pricing", "Prices are in Indian Rupees and include applicable taxes. We may correct pricing errors and will contact you before dispatch if a price changes."],
      ["Orders", "An order is confirmed when we accept it. We may cancel orders that cannot be fulfilled, with a full refund of any amount paid."],
      ["Governing law", `These terms are governed by the laws of India. Courts in ${site.city}, ${site.state} have jurisdiction.`],
    ],
  },
  {
    slug: "shipping",
    title: "Shipping Policy",
    sections: [
      ["Delivery charges", `Delivery is free on orders of ₹${store.freeShippingAbove} and above. A charge of ₹${store.shippingFee} applies to smaller orders.`],
      ["Dispatch", "Orders are usually dispatched within 1 to 2 working days of confirmation."],
      ["Delivery time", `Delivery within ${site.city} is usually faster; other locations in India typically take 3 to 7 working days depending on the courier.`],
      ["Cash on Delivery", "Cash on Delivery is available on eligible orders. Please keep the exact amount ready."],
      ["Store pickup", `You can also collect your order from our ${site.city} store. Contact us on WhatsApp to arrange pickup.`],
    ],
  },
  {
    slug: "returns",
    title: "Returns & Refunds",
    sections: [
      ["Damaged or wrong items", "If you receive a damaged, expired or wrong product, contact us within 48 hours of delivery with photos of the product and packaging. We will replace it or refund you."],
      ["Opened products", "For hygiene and safety reasons, opened or used medicines, oils and cosmetics cannot be returned unless they were damaged or incorrect on arrival."],
      ["Refunds", "Approved refunds for online payments are returned to the original payment method within 5 to 7 working days. Cash on Delivery refunds are made by bank transfer or UPI."],
      ["Cancellations", "You can cancel an order before it is dispatched by calling or messaging us on WhatsApp."],
    ],
  },
];
