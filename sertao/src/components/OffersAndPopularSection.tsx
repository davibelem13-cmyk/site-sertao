"use client";

import React from "react";
import { Flame, TrendingUp } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface OffersAndPopularSectionProps {
  offers: Product[];
  mostPopular: Product[];
}

export function OffersAndPopularSection({
  offers,
  mostPopular,
}: OffersAndPopularSectionProps) {
  return (
    <>
      {/* Ofertas que fazem a diferença */}
      <section
        id="ofertas"
        className="bg-white py-20 sm:py-24 border-b border-[#E8DFD1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#F4EFE6] via-[#FAF8F4] to-[#E8DFD1]/60 border border-[#E45A24]/25 p-6 sm:p-10 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E45A24] text-white text-xs font-bold uppercase tracking-wider mb-3">
                <Flame className="w-3.5 h-3.5" />
                <span>Seleção Promocional</span>
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#193226] tracking-tight">
                Ofertas que fazem a diferença
              </h2>
              <p className="text-sm sm:text-base text-[#555C57] mt-2 max-w-xl">
                Condições especiais em materiais essenciais, metais, iluminação e ferramentas com estoque pronto para entrega.
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs font-mono uppercase tracking-wider text-[#E45A24] font-bold">
                Descontos reais
              </p>
              <p className="text-sm font-semibold text-[#193226]">
                {offers.length} produtos com preço reduzido
              </p>
            </div>
          </div>

          {offers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {offers.slice(0, 8).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  variant="offer"
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#555C57]">
              Novas ofertas em atualização no painel administrativo.
            </p>
          )}
        </div>
      </section>

      {/* Produtos Mais Procurados */}
      <section className="bg-[#FAF8F4] py-20 sm:py-24 border-b border-[#E8DFD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#3E5C48] mb-2">
                <TrendingUp className="w-4 h-4 text-[#E45A24]" />
                <span>Curadoria de Alta Demanda</span>
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#193226] tracking-tight">
                Produtos Mais Procurados
              </h2>
            </div>
            <p className="text-sm text-[#555C57] max-w-md">
              Os itens favoritos de arquitetos, mestres de obras e clientes residenciais em todo o país.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mostPopular.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
