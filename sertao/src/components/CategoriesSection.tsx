"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Layers } from "lucide-react";
import type { Category } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

interface CategoriesSectionProps {
  categories: Category[];
  activeCategory: string;
  onSelectCategory: (slug: string) => void;
}

export function CategoriesSection({
  categories,
  activeCategory,
  onSelectCategory,
}: CategoriesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".category-card-anim", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleBrowse = (slug: string) => {
    onSelectCategory(slug);
    const el = document.getElementById("catalogo");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="categorias"
      ref={sectionRef}
      className="bg-white py-20 sm:py-24 border-b border-[#E8DFD1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#3E5C48] mb-3">
              <Layers className="w-4 h-4 text-[#E45A24]" />
              <span>Departamentos SERTÃO</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#193226] tracking-tight">
              Categorias de Produtos
            </h2>
          </div>
          <p className="text-sm text-[#555C57] max-w-md">
            Selecione um departamento para filtrar automaticamente os produtos disponíveis no catálogo abaixo.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            return (
              <div
                key={cat.id}
                className={`category-card-anim group flex flex-col rounded-2xl overflow-hidden border transition-all duration-300 bg-[#FAF8F4] ${
                  isSelected
                    ? "border-[#193226] ring-2 ring-[#193226]/15 shadow-lg"
                    : "border-[#E8DFD1] hover:border-[#3E5C48] hover:shadow-xl hover:shadow-[#193226]/5"
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#F4EFE6]">
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {typeof cat.product_count === "number" && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-xs text-[11px] font-bold text-[#193226] shadow-xs">
                      {cat.product_count}{" "}
                      {cat.product_count === 1 ? "item" : "itens"}
                    </span>
                  )}
                </div>

                <div className="flex-1 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#193226] leading-snug">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#555C57] mt-1.5 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBrowse(cat.slug)}
                    className="inline-flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8DFD1] group-hover:bg-[#193226] group-hover:text-white group-hover:border-[#193226] text-xs font-bold text-[#193226] transition-colors cursor-pointer"
                  >
                    <span>Visualizar produtos</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
