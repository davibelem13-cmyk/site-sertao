import React from "react";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import {
  getCategories,
  getProductBySlug,
  getProducts,
  getStoreSettings,
} from "@/lib/catalog";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || !product.is_active) {
    notFound();
  }

  const categories = getCategories();
  const settings = getStoreSettings();
  const related = getProducts({ categoryId: product.category_id })
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <ProductDetailClient
          product={product}
          related={related}
          whatsappNumber={settings.whatsapp_number}
        />
      </main>
      <Footer categories={categories} settings={settings} />
    </div>
  );
}
