import React from "react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getCategories, getStoreSettings } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default function TermosPage() {
  const categories = getCategories();
  const settings = getStoreSettings();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 pt-28 space-y-6">
        <Link href="/" className="text-xs font-bold uppercase tracking-wider text-[#3E5C48] hover:underline">
          ← Voltar para a loja
        </Link>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#193226]">
          Termos de Uso — {settings.store_name}
        </h1>
        <p className="text-sm text-[#555C57] leading-relaxed">
          Estes termos regem o uso da plataforma digital da {settings.store_name}, incluindo consulta de catálogo, cotações de materiais, registro de pedidos e atendimento comercial.
        </p>
        <section className="space-y-2 text-sm text-[#555C57] leading-relaxed">
          <h2 className="font-display font-bold text-lg text-[#193226]">
            1. Preços, ofertas e estoque
          </h2>
          <p>
            Os preços e estoques exibidos refletem nossa base em tempo real. Promoções identificadas na seção &quot;Ofertas que fazem a diferença&quot; são válidas enquanto durarem os estoques ou conforme vigência definida pela administração da loja.
          </p>
        </section>
        <section className="space-y-2 text-sm text-[#555C57] leading-relaxed">
          <h2 className="font-display font-bold text-lg text-[#193226]">
            2. Pagamentos e garantias
          </h2>
          <p>
            As cobranças eletrônicas são processadas exclusivamente após integração ativa do gateway de pagamento autorizado. Todos os produtos acompanham garantia de fábrica conforme legislação vigente.
          </p>
        </section>
      </main>
      <Footer categories={categories} settings={settings} />
    </div>
  );
}
