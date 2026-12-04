"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BrandLogo } from "./BrandLogo";

interface HeaderProps {
  onQuickSearch?: (query: string) => void;
  transparentOverHero?: boolean;
}

export function Header({
  onQuickSearch,
  transparentOverHero = false,
}: HeaderProps) {
  const { totalItems, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isLightMode = transparentOverHero && !scrolled && !mobileMenuOpen;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onQuickSearch) {
      onQuickSearch(searchTerm);
      const el = document.getElementById("catalogo");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = `/?q=${encodeURIComponent(searchTerm)}#catalogo`;
    }
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { label: "Universo", href: "/#universo" },
    { label: "Categorias", href: "/#categorias" },
    { label: "Catálogo", href: "/#catalogo" },
    { label: "Ofertas", href: "/#ofertas", highlight: true },
    { label: "Sobre", href: "/#sobre" },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        isLightMode
          ? "bg-gradient-to-b from-[#112219]/75 to-transparent text-white py-4"
          : "bg-white/95 backdrop-blur-md text-[#1B1E1C] border-b border-[#E8DFD1] py-3 shadow-xs"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link href="/" aria-label="SERTÃO — Página Inicial" className="shrink-0">
          <BrandLogo variant={isLightMode ? "light" : "dark"} size="md" />
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Navegação principal">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`text-sm font-semibold tracking-tight transition-colors ${
                link.highlight
                  ? isLightMode
                    ? "text-[#FF986B] hover:text-white"
                    : "text-[#E45A24] hover:text-[#C94816]"
                  : isLightMode
                    ? "text-white/90 hover:text-white"
                    : "text-[#1B1E1C]/80 hover:text-[#193226]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <form
            onSubmit={handleSearchSubmit}
            className={`hidden md:flex items-center rounded-full px-3.5 py-1.5 border transition-colors ${
              isLightMode
                ? "bg-white/12 border-white/25 text-white placeholder:text-white/70"
                : "bg-[#FAF8F4] border-[#E8DFD1] text-[#1B1E1C]"
            }`}
          >
            <Search className="w-4 h-4 opacity-70 mr-2 shrink-0" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar produtos..."
              aria-label="Buscar produtos na loja"
              className={`bg-transparent text-xs sm:text-sm w-36 lg:w-44 focus:outline-none ${
                isLightMode
                  ? "placeholder:text-white/75 text-white"
                  : "placeholder:text-[#555C57] text-[#1B1E1C]"
              }`}
            />
          </form>

          <Link
            href="/admin"
            title="Painel Administrativo"
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors ${
              isLightMode
                ? "border-white/25 text-white/90 hover:bg-white/15"
                : "border-[#E8DFD1] text-[#555C57] hover:text-[#193226] hover:bg-[#F4EFE6]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
              isLightMode
                ? "bg-white text-[#193226] hover:bg-[#F4EFE6]"
                : "bg-[#193226] text-white hover:bg-[#274736]"
            }`}
            aria-label="Abrir carrinho"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Carrinho</span>
            {totalItems > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#E45A24] text-white text-[11px] font-bold">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className={`lg:hidden p-2 rounded-lg transition-colors cursor-pointer ${
              isLightMode
                ? "text-white hover:bg-white/15"
                : "text-[#193226] hover:bg-[#F4EFE6]"
            }`}
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#E8DFD1] px-4 py-5 space-y-4 shadow-xl text-[#1B1E1C]">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center rounded-xl px-3.5 py-2.5 bg-[#FAF8F4] border border-[#E8DFD1]"
          >
            <Search className="w-4 h-4 text-[#555C57] mr-2.5" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="O que você procura para sua obra?"
              className="bg-transparent text-sm w-full focus:outline-none"
            />
          </form>

          <nav className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border border-[#E8DFD1] ${
                  link.highlight
                    ? "bg-[#E45A24]/10 text-[#E45A24] border-[#E45A24]/30"
                    : "bg-[#FAF8F4] text-[#193226]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-xl text-sm font-semibold border border-[#E8DFD1] bg-[#FAF8F4] text-[#193226] flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Painel Admin
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
