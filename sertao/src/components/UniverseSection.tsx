"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Compass } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const UNIVERSE_CARDS = [
  {
    eyebrow: "01 · Ambientes Residenciais",
    title: "Espaços pensados para viver bem",
    description:
      "Texturas naturais, marcenaria, metais e peças de décor que valorizam cada cômodo da casa.",
    image: "/images/editorial/universe-home.jpg",
    categorySlug: "produtos-para-casa",
    span: "lg:col-span-7",
  },
  {
    eyebrow: "02 · Construções",
    title: "Solidez do alicerce ao revestimento",
    description:
      "Porcelanatos retificados, argamassas técnicas e insumos de confiança para obras residenciais e comerciais.",
    image: "/images/editorial/universe-construction.jpg",
    categorySlug: "materiais-de-construcao",
    span: "lg:col-span-5",
  },
  {
    eyebrow: "03 · Iluminação",
    title: "Luz que desenha a arquitetura",
    description:
      "Pendentes esculturais e spots LED com alto índice de reprodução de cores.",
    image: "/images/editorial/universe-lighting.jpg",
    categorySlug: "iluminacao",
    span: "lg:col-span-5",
  },
  {
    eyebrow: "04 · Materiais Hidráulicos",
    title: "Precisão em metais, tubos e vazão",
    description:
      "Monocomandos, duchas slim, conexões e registros duráveis para cozinha e banheiro.",
    image: "/images/products/cat-hidraulica.jpg",
    categorySlug: "hidraulica",
    span: "lg:col-span-7",
  },
  {
    eyebrow: "05 · Ferramentas",
    title: "Performance para quem executa",
    description:
      "Parafusadeiras brushless, jogos de chaves em cromo vanádio e kits de alta precisão.",
    image: "/images/products/cat-ferramentas.jpg",
    categorySlug: "ferramentas",
    span: "lg:col-span-6",
  },
  {
    eyebrow: "06 · Produtos para Casa",
    title: "Utilidades & design no dia a dia",
    description:
      "Organizadores, cerâmicas e utilidades funcionais com estética contemporânea.",
    image: "/images/products/cat-casa.jpg",
    categorySlug: "produtos-para-casa",
    span: "lg:col-span-6",
  },
];

interface UniverseSectionProps {
  onSelectCategory: (slug: string) => void;
}

export function UniverseSection({ onSelectCategory }: UniverseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".universe-reveal", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCardClick = (slug: string) => {
    onSelectCategory(slug);
    const el = document.getElementById("catalogo");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="universo"
      ref={sectionRef}
      className="relative bg-[#FAF8F4] py-20 sm:py-28 editorial-grain border-b border-[#E8DFD1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="space-y-4 max-w-2xl">
            <div className="universe-reveal inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#3E5C48]">
              <Compass className="w-4 h-4 text-[#E45A24]" />
              <span>O Universo da Sertão</span>
            </div>
            <h2 className="universe-reveal font-display font-extrabold text-3xl sm:text-5xl text-[#193226] tracking-tight leading-[1.08]">
              Construir. Reformar. Transformar.
            </h2>
          </div>

          <p className="universe-reveal text-sm sm:text-base text-[#555C57] max-w-md leading-relaxed">
            Reunimos engenharia, acabamento e design residencial sob o mesmo teto — para que sua obra avance com confiança da primeira parede aos detalhes finais.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {UNIVERSE_CARDS.map((card) => (
            <button
              key={card.eyebrow}
              type="button"
              onClick={() => handleCardClick(card.categorySlug)}
              className={`universe-reveal group relative text-left rounded-3xl overflow-hidden bg-[#193226] ${card.span} h-[330px] sm:h-[380px] shadow-lg shadow-[#193226]/5 cursor-pointer`}
            >
              <img
                src={card.image}
                alt={card.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#102018]/92 via-[#102018]/40 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8 text-white">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#FF986B] mb-2">
                  {card.eyebrow}
                </span>
                <h3 className="font-display font-bold text-xl sm:text-2xl leading-tight mb-2">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#E8DFD1]/85 max-w-md line-clamp-2">
                  {card.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Transition Band to Catalog */}
        <div className="universe-reveal mt-16 rounded-3xl bg-[#193226] text-white p-7 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#FF986B]">
              Transição para a Loja Virtual
            </p>
            <h3 className="font-display font-bold text-2xl sm:text-3xl mt-1">
              Pronto para escolher os itens da sua obra?
            </h3>
            <p className="text-sm text-[#E8DFD1]/80 mt-1">
              Explore as 10 categorias completas com estoque em tempo real e parcelamento facilitado.
            </p>
          </div>
          <a
            href="#categorias"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F4EFE6] text-[#193226] hover:bg-white font-bold text-sm transition-colors"
          >
            Explorar categorias
            <ArrowDown className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
