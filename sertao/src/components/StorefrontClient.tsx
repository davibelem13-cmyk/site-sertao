"use client";

import React, { useState } from "react";
import type { Category, Product, StoreSettings } from "@/lib/types";
import { CatalogSection } from "./CatalogSection";
import { CategoriesSection } from "./CategoriesSection";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { InstitutionalSection } from "./InstitutionalSection";
import { OffersAndPopularSection } from "./OffersAndPopularSection";
import { UniverseSection } from "./UniverseSection";

interface StorefrontClientProps {
  categories: Category[];
  products: Product[];
  brands: string[];
  settings: StoreSettings;
  initialCategory?: string;
  initialQuery?: string;
}

export function StorefrontClient({
  categories,
  products,
  brands,
  settings,
  initialCategory = "todas",
  initialQuery = "",
}: StorefrontClientProps) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  const offers = products.filter((p) => p.is_offer);
  const mostPopular = [...products].sort((a, b) => b.sales_count - a.sales_count);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header
        transparentOverHero={true}
        onQuickSearch={(q) => setSearchQuery(q)}
      />

      <main className="flex-1">
        {/* 1. Apresentação visual impactante da marca Sertão */}
        <HeroSection />

        {/* 2. Universo da loja + 3. Transição elegante para o catálogo */}
        <UniverseSection onSelectCategory={(slug) => setActiveCategory(slug)} />

        {/* 4. Categorias de produtos */}
        <CategoriesSection
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={(slug) => setActiveCategory(slug)}
        />

        {/* 5. Catálogo completo com busca, filtros e cards */}
        <CatalogSection
          products={products}
          categories={categories}
          brands={brands}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {/* 6. Ofertas que fazem a diferença + Mais procurados */}
        <OffersAndPopularSection offers={offers} mostPopular={mostPopular} />

        {/* 7. Informações institucionais e contato */}
        <InstitutionalSection settings={settings} />
      </main>

      <Footer categories={categories} settings={settings} />
    </div>
  );
}
