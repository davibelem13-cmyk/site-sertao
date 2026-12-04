import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { CartDrawer } from "@/components/CartDrawer";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { CartProvider } from "@/context/CartContext";
import { getStoreSettings } from "@/lib/catalog";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "SERTÃO | Materiais de Construção, Ferramentas, Elétrica, Hidráulica e Casa",
  description:
    "Tudo para construir, reformar e transformar. Da construção da sua casa aos detalhes que fazem a diferença — catálogo completo com entrega rápida.",
  keywords: [
    "materiais de construção",
    "ferramentas",
    "elétrica",
    "hidráulica",
    "iluminação",
    "casa",
    "acabamentos",
    "Sertão",
  ],
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getStoreSettings();

  return (
    <html
      lang="pt-BR"
      className={`${plusJakarta.variable} ${bricolage.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#1B1E1C] selection:bg-[#193226] selection:text-white">
        <CartProvider>
          <SmoothScrollProvider>
            {children}
            <CartDrawer
              freeShippingThreshold={settings.free_shipping_threshold}
            />
            <WhatsAppButton
              whatsappNumber={settings.whatsapp_number}
              storeName={settings.store_name}
            />
          </SmoothScrollProvider>
        </CartProvider>
      </body>
    </html>
  );
}
