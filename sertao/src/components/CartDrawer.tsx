"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatBRL } from "@/lib/format";

interface CartDrawerProps {
  freeShippingThreshold?: number;
}

export function CartDrawer({ freeShippingThreshold = 499 }: CartDrawerProps) {
  const {
    items,
    isOpen,
    subtotal,
    totalItems,
    toastMessage,
    closeCart,
    removeItem,
    updateQuantity,
  } = useCart();

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <>
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 right-5 z-50 flex items-center gap-3 rounded-xl bg-[#193226] text-white px-4 py-3 shadow-2xl border border-white/10 text-sm max-w-sm animate-in fade-in"
        >
          <ShoppingBag className="w-4 h-4 text-[#E45A24] shrink-0" />
          <span className="line-clamp-1 font-medium">{toastMessage}</span>
        </div>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#1B1E1C]/55 backdrop-blur-xs transition-opacity"
          role="dialog"
          aria-modal="true"
          aria-label="Carrinho de compras"
        >
          <div className="flex-1" onClick={closeCart} />
          <aside className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E8DFD1]">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#E8DFD1] bg-[#FAF8F4]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#193226]" />
                <h2 className="font-display font-bold text-lg text-[#193226]">
                  Seu Carrinho
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#193226] text-white">
                  {totalItems}
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="p-2 rounded-lg text-[#555C57] hover:text-[#193226] hover:bg-[#E8DFD1]/50 transition-colors cursor-pointer"
                aria-label="Fechar carrinho"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#F4EFE6] border-b border-[#E8DFD1]">
                <div className="flex items-center gap-2 text-xs text-[#193226] font-medium mb-1.5">
                  <Truck className="w-4 h-4 text-[#E45A24] shrink-0" />
                  {remainingForFreeShipping === 0 ? (
                    <span>Você ganhou frete grátis para este pedido!</span>
                  ) : (
                    <span>
                      Faltam{" "}
                      <strong className="font-bold">
                        {formatBRL(remainingForFreeShipping)}
                      </strong>{" "}
                      para frete grátis
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E8DFD1] overflow-hidden">
                  <div
                    className="h-full bg-[#193226] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-[#F4EFE6] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#193226]/70" />
                  </div>
                  <p className="font-display font-semibold text-lg text-[#1B1E1C] mb-1">
                    Seu carrinho está vazio
                  </p>
                  <p className="text-sm text-[#555C57] max-w-xs mb-6">
                    Explore nossa curadoria de materiais, ferramentas e peças para casa.
                  </p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="px-5 py-2.5 rounded-full bg-[#193226] text-white text-sm font-semibold hover:bg-[#274736] transition-colors cursor-pointer"
                  >
                    Continuar comprando
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex gap-4 p-3.5 rounded-2xl border border-[#E8DFD1] bg-[#FAF8F4]/70"
                  >
                    <Link
                      href={`/produto/${item.slug}`}
                      onClick={closeCart}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-[#F4EFE6] shrink-0 border border-[#E8DFD1]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] uppercase tracking-wider text-[#555C57] font-semibold">
                        {item.categoryName}
                      </span>
                      <Link
                        href={`/produto/${item.slug}`}
                        onClick={closeCart}
                        className="block text-sm font-semibold text-[#1B1E1C] hover:text-[#193226] line-clamp-2 leading-snug mt-0.5"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#E8DFD1] rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="p-1.5 text-[#555C57] hover:text-[#193226] cursor-pointer"
                            aria-label="Diminuir quantidade"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.stock}
                            className="p-1.5 text-[#555C57] hover:text-[#193226] disabled:opacity-40 cursor-pointer"
                            aria-label="Aumentar quantidade"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-[#193226]">
                            {formatBRL(item.price * item.quantity)}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="inline-flex items-center gap-1 text-[11px] text-[#555C57] hover:text-[#E45A24] mt-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remover
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#E8DFD1] bg-[#FAF8F4] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#555C57]">
                    <span>Subtotal</span>
                    <span>{formatBRL(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#193226] pt-1 border-t border-[#E8DFD1]">
                    <span>Total estimado</span>
                    <span>{formatBRL(subtotal)}</span>
                  </div>
                  <p className="text-[11px] text-[#555C57]">
                    Frete ou retirada gratuita calculados no checkout.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="w-full py-3.5 px-5 rounded-full bg-[#193226] hover:bg-[#274736] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-[#193226]/15"
                  >
                    Avançar para o checkout
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="w-full py-2.5 px-5 rounded-full border border-[#193226]/20 text-[#193226] hover:bg-[#E8DFD1]/50 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Continuar comprando
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
