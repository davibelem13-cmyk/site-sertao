"use client";

import React, { useMemo, useState } from "react";
import {
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Tag,
} from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface CatalogSectionProps {
  products: Product[];
  categories: Category[];
  brands: string[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeCategory: string;
  onCategoryChange: (slug: string) => void;
}

type PriceRangeKey = "all" | "under_150" | "150_500" | "over_500";
type SortKey = "bestsellers" | "price_asc" | "price_desc" | "newest";

export function CatalogSection({
  products,
  categories,
  brands,
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
}: CatalogSectionProps) {
  const [priceRange, setPriceRange] = useState<PriceRangeKey>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("todas");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [onlyOffers, setOnlyOffers] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortKey>("bestsellers");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.sku} ${p.short_description} ${p.category_name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (activeCategory !== "todas" && p.category_slug !== activeCategory) {
        return false;
      }

      if (selectedBrand !== "todas" && p.brand !== selectedBrand) {
        return false;
      }

      if (priceRange === "under_150" && p.price > 150) return false;
      if (priceRange === "150_500" && (p.price < 150 || p.price > 500))
        return false;
      if (priceRange === "over_500" && p.price <= 500) return false;

      if (inStockOnly && p.stock <= 0) return false;
      if (onlyOffers && !p.is_offer) return false;

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price_asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        sorted.sort((a, b) => b.id - a.id);
        break;
      case "bestsellers":
      default:
        sorted.sort((a, b) => b.sales_count - a.sales_count);
        break;
    }

    return sorted;
  }, [
    products,
    searchQuery,
    activeCategory,
    selectedBrand,
    priceRange,
    inStockOnly,
    onlyOffers,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    activeCategory !== "todas" ||
    selectedBrand !== "todas" ||
    priceRange !== "all" ||
    inStockOnly ||
    onlyOffers;

  const resetFilters = () => {
    onSearchChange("");
    onCategoryChange("todas");
    setSelectedBrand("todas");
    setPriceRange("all");
    setInStockOnly(false);
    setOnlyOffers(false);
    setSortBy("bestsellers");
  };

  return (
    <section
      id="catalogo"
      className="bg-[#FAF8F4] py-20 sm:py-24 border-b border-[#E8DFD1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3E5C48] mb-2">
              Loja Online SERTÃO
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#193226] tracking-tight">
              Catálogo Completo
            </h2>
          </div>

          {/* Search Bar + Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="w-4 h-4 text-[#555C57] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar por nome, marca ou código..."
                aria-label="Pesquisar produtos pelo nome"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] text-sm font-semibold text-[#193226] cursor-pointer"
              >
                <Filter className="w-4 h-4" />
                Filtros
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Ordenar produtos"
                className="px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm font-semibold text-[#193226] cursor-pointer"
              >
                <option value="bestsellers">Mais vendidos</option>
                <option value="price_asc">Menor preço</option>
                <option value="price_desc">Maior preço</option>
                <option value="newest">Novidades</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills Quick Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
          <button
            type="button"
            onClick={() => onCategoryChange("todas")}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              activeCategory === "todas"
                ? "bg-[#193226] text-white"
                : "bg-white border border-[#E8DFD1] text-[#555C57] hover:text-[#193226]"
            }`}
          >
            Todas as categorias
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.slug)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeCategory === cat.slug
                  ? "bg-[#193226] text-white"
                  : "bg-white border border-[#E8DFD1] text-[#555C57] hover:text-[#193226]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Filters */}
          <aside
            className={`lg:col-span-3 rounded-2xl bg-white border border-[#E8DFD1] p-5 space-y-6 ${
              mobileFiltersOpen ? "block" : "hidden lg:block"
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#E8DFD1] pb-3">
              <div className="flex items-center gap-2 font-display font-bold text-sm text-[#193226]">
                <SlidersHorizontal className="w-4 h-4" />
                <span>Refinar busca</span>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#E45A24] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Limpar
                </button>
              )}
            </div>

            {/* Faixa de Preço */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#555C57] mb-2.5">
                Faixa de preço
              </h3>
              <div className="space-y-1.5 text-sm">
                {[
                  { key: "all", label: "Qualquer valor" },
                  { key: "under_150", label: "Até R$ 150" },
                  { key: "150_500", label: "R$ 150 a R$ 500" },
                  { key: "over_500", label: "Acima de R$ 500" },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center gap-2.5 py-1 cursor-pointer text-[#1B1E1C]"
                  >
                    <input
                      type="radio"
                      name="priceRange"
                      checked={priceRange === opt.key}
                      onChange={() => setPriceRange(opt.key as PriceRangeKey)}
                      className="accent-[#193226]"
                    />
                    <span className="text-xs sm:text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Marca */}
            <div>
              <label
                htmlFor="brand-filter"
                className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-2"
              >
                Marca
              </label>
              <select
                id="brand-filter"
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm font-medium text-[#1B1E1C] focus:border-[#193226] focus:outline-none"
              >
                <option value="todas">Todas as marcas</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            {/* Toggles */}
            <div className="space-y-3 pt-2 border-t border-[#E8DFD1]">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-sm font-medium text-[#1B1E1C]">
                  Somente em estoque
                </span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#193226]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E45A24]">
                  <Tag className="w-3.5 h-3.5" />
                  Apenas ofertas
                </span>
                <input
                  type="checkbox"
                  checked={onlyOffers}
                  onChange={(e) => setOnlyOffers(e.target.checked)}
                  className="w-4 h-4 accent-[#E45A24]"
                />
              </label>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            <div className="flex items-center justify-between mb-5 text-xs sm:text-sm text-[#555C57]">
              <span>
                Exibindo{" "}
                <strong className="text-[#193226]">
                  {filteredProducts.length}
                </strong>{" "}
                {filteredProducts.length === 1 ? "produto" : "produtos"}
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#E8DFD1] p-12 text-center space-y-3">
                <p className="font-display font-bold text-lg text-[#193226]">
                  Nenhum produto encontrado com esses filtros
                </p>
                <p className="text-sm text-[#555C57]">
                  Tente alterar os termos da busca ou limpar os filtros aplicados.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#193226] text-white text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restaurar catálogo completo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
