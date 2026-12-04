import React from "react";
import { StorefrontClient } from "@/components/StorefrontClient";
import {
  getBrands,
  getCategories,
  getProducts,
  getStoreSettings,
} from "@/lib/catalog";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const categories = getCategories();
  const products = getProducts({ sort: "bestsellers" });
  const brands = getBrands();
  const settings = getStoreSettings();

  return (
    <StorefrontClient
      categories={categories}
      products={products}
      brands={brands}
      settings={settings}
      initialCategory={params.category || "todas"}
      initialQuery={params.q || ""}
    />
  );
}
