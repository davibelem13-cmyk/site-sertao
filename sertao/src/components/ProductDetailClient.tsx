"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  calcDiscountPercent,
  formatBRL,
  formatInstallment,
} from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
  whatsappNumber: string;
}

export function ProductDetailClient({
  product,
  related,
  whatsappNumber,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const discount = calcDiscountPercent(product.price, product.compare_at_price);
  const outOfStock = product.stock <= 0;
  const cleanPhone = whatsappNumber.replace(/\D/g, "") || "5585999990000";
  const whatsappHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Olá! Gostaria de informações sobre o produto "${product.name}" (SKU: ${product.sku}).`
  )}`;

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addItem(product, quantity);
    router.push("/checkout");
  };

  const specEntries = Object.entries(product.specs || {});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pt-28">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/#catalogo"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#193226] hover:text-[#E45A24] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao catálogo
        </Link>
        <span className="text-xs font-mono text-[#555C57]">
          SKU: {product.sku}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Image Container */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#F4EFE6] border border-[#E8DFD1] shadow-lg shadow-[#193226]/5">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {(product.is_offer || discount) && (
              <span className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full bg-[#E45A24] text-white text-xs font-bold shadow-md">
                {discount ? `-${discount}% OFF` : "OFERTA ESPECIAL"}
              </span>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#3E5C48]">
              <span>{product.category_name}</span>
              <span>·</span>
              <span>{product.brand}</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#193226] mt-2 leading-tight">
              {product.name}
            </h1>
            <p className="text-sm sm:text-base text-[#555C57] mt-3 leading-relaxed">
              {product.short_description}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF8F4] border border-[#E8DFD1] p-6 space-y-2">
            {product.compare_at_price &&
              product.compare_at_price > product.price && (
                <p className="text-sm text-[#555C57] line-through">
                  De {formatBRL(product.compare_at_price)}
                </p>
              )}
            <div className="flex items-baseline gap-3">
              <span className="font-display font-extrabold text-4xl text-[#193226]">
                {formatBRL(product.price)}
              </span>
              {discount && (
                <span className="text-xs font-bold text-[#E45A24] bg-[#E45A24]/10 px-2.5 py-1 rounded-full">
                  Economia de{" "}
                  {formatBRL((product.compare_at_price || 0) - product.price)}
                </span>
              )}
            </div>
            <p className="text-sm text-[#555C57]">
              {formatInstallment(product.price, product.installments_max)}
            </p>

            <div className="pt-2 text-xs font-semibold">
              {outOfStock ? (
                <span className="text-[#E45A24]">
                  Produto temporariamente esgotado
                </span>
              ) : (
                <span className="text-[#274736]">
                  Em estoque ({product.stock} unidades disponíveis)
                </span>
              )}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#E8DFD1] rounded-xl bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-[#555C57] hover:text-[#193226] cursor-pointer"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold text-sm tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 1, q + 1))
                  }
                  disabled={outOfStock || quantity >= product.stock}
                  className="p-2 text-[#555C57] hover:text-[#193226] disabled:opacity-40 cursor-pointer"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#193226] hover:bg-[#274736] text-white font-bold text-sm transition-colors disabled:opacity-50 cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    Adicionado ao carrinho
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Adicionar ao carrinho
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#E45A24] hover:bg-[#C94816] text-white font-bold text-sm transition-colors disabled:opacity-50 cursor-pointer"
              >
                Comprar agora
              </button>
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl border border-[#E8DFD1] hover:border-[#1F7A4D] text-[#193226] hover:bg-[#FAF8F4] text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#1F7A4D]" />
              Tirar dúvida ou solicitar orçamento em volume via WhatsApp
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#555C57]">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1]">
              <Truck className="w-4 h-4 text-[#193226] shrink-0" />
              <span>Entrega rápida ou retirada em loja física</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1]">
              <ShieldCheck className="w-4 h-4 text-[#193226] shrink-0" />
              <span>Garantia oficial do fabricante + NF-e</span>
            </div>
          </div>

          {/* Description & Specs */}
          <div className="pt-4 border-t border-[#E8DFD1] space-y-5">
            <div>
              <h2 className="font-display font-bold text-lg text-[#193226] mb-2">
                Descrição do produto
              </h2>
              <p className="text-sm text-[#555C57] leading-relaxed">
                {product.description}
              </p>
            </div>

            {specEntries.length > 0 && (
              <div>
                <h3 className="font-display font-bold text-base text-[#193226] mb-3">
                  Especificações técnicas
                </h3>
                <dl className="divide-y divide-[#E8DFD1] rounded-2xl border border-[#E8DFD1] bg-[#FAF8F4]/70 overflow-hidden">
                  {specEntries.map(([key, val]) => (
                    <div
                      key={key}
                      className="grid grid-cols-2 px-4 py-2.5 text-xs sm:text-sm"
                    >
                      <dt className="font-semibold text-[#555C57]">
                        {key.replaceAll("_", " ")}
                      </dt>
                      <dd className="text-[#1B1E1C] font-medium">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E8DFD1]">
          <h2 className="font-display font-extrabold text-2xl text-[#193226] mb-8">
            Produtos relacionados
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
