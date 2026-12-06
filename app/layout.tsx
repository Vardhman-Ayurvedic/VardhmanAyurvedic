import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Suspense } from "react";
import { CartProvider } from "@/components/cart-context";
import { ActiveHeader, HeaderView } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { AnnouncementBar } from "@/components/announcement-bar";
import { StoreProvider } from "@/components/site-context";
import { getSiteContent } from "@/lib/content";
import { site } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz", "SOFT"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Ayurvedic Medicines, Herbs & Wellness Since 1988`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  themeColor: "#164e41",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const content = await getSiteContent();
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <StoreProvider store={content.store}>
          <CartProvider>
            <AnnouncementBar messages={content.announcements} />
            <Suspense fallback={<HeaderView pathname={null} />}>
              <ActiveHeader />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Footer />
            <WhatsAppFloat />
          </CartProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
