"use client";

import { useStore } from "@/components/site-context";
import { whatsappLink } from "@/lib/site";

export function NotifyLink({ productName, className, children }: { productName: string; className?: string; children: React.ReactNode }) {
  const { whatsapp } = useStore();
  return (
    <a href={whatsappLink(whatsapp, `Hello, please tell me when ${productName} is back in stock.`)} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
