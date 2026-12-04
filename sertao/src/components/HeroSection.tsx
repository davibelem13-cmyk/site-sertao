"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, Flame, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 34,
        opacity: 0,
        duration: 0.95,
        stagger: 0.11,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      if (bgRef.current) {
        gsap.to(bgRef.current, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[96vh] flex items-end pb-14 pt-32 sm:pb-20 overflow-hidden bg-[#13261D]"
    >
      {/* Background Architectural Image with Parallax */}
      <div
        ref={bgRef}
        className="absolute inset-0 -top-12 -bottom-12 will-change-transform"
      >
        <img
          src="/images/editorial/hero-house.jpg"
          alt="Casa moderna em fase final de construção e acabamento arquitetônico — SERTÃO"
          className="w-full h-full object-cover object-center hero-kenburns"
        />
      </div>

      {/* Editorial Gradient Scrim */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#0F2018]/92 via-[#13261D]/55 to-[#13261D]/45"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0F2018]/80 via-[#0F2018]/25 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-3xl space-y-6">
          <div className="hero-stagger inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[#F4EFE6]">
            <Sparkles className="w-3.5 h-3.5 text-[#FF986B]" />
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em]">
              SERTÃO · Arquitetura, Construção & Casa
            </span>
          </div>

          <div className="hero-stagger space-y-2">
            <p className="font-display text-sm sm:text-base font-bold tracking-[0.35em] text-[#E8DFD1] uppercase">
              SERTÃO
            </p>
            <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-[68px] text-white leading-[1.03] tracking-tight">
              Tudo para construir, reformar e transformar.
            </h1>
          </div>

          <p className="hero-stagger text-base sm:text-xl text-[#E8DFD1]/90 max-w-2xl leading-relaxed font-normal">
            Da construção da sua casa aos detalhes que fazem a diferença.
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => scrollTo("catalogo")}
              className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#F4EFE6] text-[#193226] hover:bg-white font-bold text-sm sm:text-base transition-all shadow-xl shadow-black/20 hover:translate-y-[-1px] cursor-pointer"
            >
              Conheça nossos produtos
              <ArrowDownRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo("ofertas")}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#E45A24] hover:bg-[#C94816] text-white font-bold text-sm sm:text-base transition-all shadow-xl shadow-[#E45A24]/30 hover:translate-y-[-1px] cursor-pointer"
            >
              <Flame className="w-4 h-4" />
              Ver ofertas
            </button>
          </div>
        </div>

        {/* Bottom Architectural Index Strip */}
        <div className="hero-stagger mt-14 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-6 text-[#FAF8F4]">
          <div>
            <p className="text-[11px] font-mono text-[#FF986B] uppercase tracking-wider">
              01 · Estrutura
            </p>
            <p className="text-sm font-semibold mt-1">
              Materiais & Acabamentos
            </p>
          </div>
          <div>
            <p className="text-[11px] font-mono text-[#FF986B] uppercase tracking-wider">
              02 · Instalações
            </p>
            <p className="text-sm font-semibold mt-1">
              Elétrica, Cabos & Hidráulica
            </p>
          </div>
          <div>
            <p className="text-[11px] font-mono text-[#FF986B] uppercase tracking-wider">
              03 · Oficina
            </p>
            <p className="text-sm font-semibold mt-1">
              Ferramentas Profissionais
            </p>
          </div>
          <div>
            <p className="text-[11px] font-mono text-[#FF986B] uppercase tracking-wider">
              04 · Interiores
            </p>
            <p className="text-sm font-semibold mt-1">
              Iluminação & Casa Contemporânea
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
