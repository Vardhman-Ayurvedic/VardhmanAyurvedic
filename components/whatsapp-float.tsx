"use client";

import { WhatsAppIcon } from "@/components/icons";
import { useStore } from "@/components/site-context";
import { whatsappLink } from "@/lib/site";

export function WhatsAppFloat() {
  const { whatsapp } = useStore();
  return (
    <a
      href={whatsappLink(whatsapp, "Hello Vardhman Ayurvedic, I would like to know more about your products.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="wa-float fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:scale-105"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
