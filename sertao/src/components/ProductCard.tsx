"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Eye, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  calcDiscountPercent,
  formatBRL,
  formatInstallment,
} from "@/lib/format";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "offer";
}

export function ProductCard({
  product,
  variant = "default",
}: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const discount = calcDiscountPercent(product.price, product.compare_at_price);
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(product, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article
      className={`group flex flex-col rounded-2xl overflow-hidden bg-white border transition-all duration-300 ${
        variant === "offer"
          ? "border-[#E45A24]/30 hover:border-[#E45A24] hover:shadow-xl hover:shadow-[#E45A24]/10"
          : "border-[#E8DFD1] hover:border-[#3E5C48] hover:shadow-xl hover:shadow-[#193226]/8"
      }`}
    >
      <Link
        href={`/produto/${product.slug}`}
        className="relative aspect-[4/3] overflow-hidden bg-[#F4EFE6] block"
      >
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {(product.is_offer || discount) && (
            <span className="px-2.5 py-1 rounded-full bg-[#E45A24] text-white text-[11px] font-bold tracking-wide shadow-md">
              {discount ? `-${discount}% OFF` : "OFERTA"}
            </span>
          )}
          {outOfStock && (
            <span className="px-2.5 py-1 rounded-full bg-[#1B1E1C]/85 text-white text-[11px] font-semibold">
              Esgotado
            </span>
          )}
        </div>

        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs text-[10px] font-mono font-semibold text-[#555C57]">
          {product.brand}
        </span>
      </Link>

      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#3E5C48]">
            {product.category_name}
          </p>
          <Link href={`/produto/${product.slug}`} className="block mt-1">
            <h3 className="font-display font-bold text-base text-[#1B1E1C] group-hover:text-[#193226] transition-colors line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="space-y-3">
          <div>
            {product.compare_at_price &&
              product.compare_at_price > product.price && (
                <p className="text-xs text-[#555C57] line-through">
                  De {formatBRL(product.compare_at_price)}
                </p>
              )}
            <p className="font-display font-extrabold text-2xl text-[#193226] tracking-tight">
              {formatBRL(product.price)}
            </p>
            <p className="text-[11px] text-[#555C57] mt-0.5">
              {formatInstallment(product.price, product.installments_max)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <Link
              href={`/produto/${product.slug}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#E8DFD1] hover:border-[#193226] text-[#193226] hover:bg-[#FAF8F4] text-xs font-bold transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              Ver produto
            </Link>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                justAdded
                  ? "bg-[#274736] text-white"
                  : variant === "offer"
                    ? "bg-[#E45A24] hover:bg-[#C94816] text-white"
                    : "bg-[#193226] hover:bg-[#274736] text-white"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Adicionado!
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {outOfStock ? "Indisponível" : "Adicionar ao carrinho"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
