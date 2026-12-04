import React from "react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getCategories, getStoreSettings } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default function PrivacidadePage() {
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
          Política de Privacidade — {settings.store_name}
        </h1>
        <p className="text-sm text-[#555C57] leading-relaxed">
          Em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018), a {settings.store_name} trata os dados pessoais coletados durante a navegação e registro de pedidos com transparência, finalidade específica e segurança.
        </p>
        <section className="space-y-2 text-sm text-[#555C57] leading-relaxed">
          <h2 className="font-display font-bold text-lg text-[#193226]">
            1. Dados coletados
          </h2>
          <p>
            Coletamos nome, e-mail, telefone, CPF/CNPJ e endereço de entrega estritamente necessários para faturamento fiscal, reserva de estoque e logística de entrega ou retirada na loja.
          </p>
        </section>
        <section className="space-y-2 text-sm text-[#555C57] leading-relaxed">
          <h2 className="font-display font-bold text-lg text-[#193226]">
            2. Armazenamento e direitos do titular
          </h2>
          <p>
            Você pode solicitar atualização, revisão ou exclusão dos seus dados cadastrais pelo e-mail {settings.email} ou pelo atendimento presencial em {settings.address}.
          </p>
        </section>
      </main>
      <Footer categories={categories} settings={settings} />
    </div>
  );
}
