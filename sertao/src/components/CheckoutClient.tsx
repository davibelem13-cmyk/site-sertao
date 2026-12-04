"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Info,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatBRL } from "@/lib/format";
import type { PaymentProviderStatus, StoreSettings } from "@/lib/types";

interface CheckoutClientProps {
  settings: StoreSettings;
  paymentStatus: PaymentProviderStatus;
}

interface CreatedOrderConfirmation {
  order_number: string;
  subtotal: number;
  shipping_cost: number;
  total: number;
  payment_status: string;
  payment_provider: string;
  payment_message: string;
}

export function CheckoutClient({
  settings,
  paymentStatus,
}: CheckoutClientProps) {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">(
    "delivery"
  );
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerDocument, setCustomerDocument] = useState("");
  const [cep, setCep] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [stateUf, setStateUf] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] =
    useState<CreatedOrderConfirmation | null>(null);

  const freeShipping =
    deliveryMethod === "pickup" ||
    subtotal >= settings.free_shipping_threshold;
  const shippingCost =
    items.length === 0 || freeShipping ? 0 : settings.shipping_flat_rate;
  const total = subtotal + shippingCost;

  const cleanWhatsApp =
    settings.whatsapp_number.replace(/\D/g, "") || "5585999990000";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          customer_document: customerDocument,
          delivery_method: deliveryMethod,
          address:
            deliveryMethod === "delivery"
              ? {
                  cep,
                  street,
                  number,
                  complement,
                  neighborhood,
                  city,
                  state: stateUf,
                }
              : {},
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Não foi possível finalizar o pedido.");
        return;
      }

      setConfirmedOrder(data.order);
      clearCart();
    } catch {
      setErrorMsg("Falha de conexão ao registrar pedido. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waText = `Olá ${settings.store_name}! Acabei de registrar o pedido ${confirmedOrder.order_number} no valor de ${formatBRL(
      confirmedOrder.total
    )}. Gostaria de confirmar os próximos passos.`;
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 pt-32">
        <div className="rounded-3xl bg-[#FAF8F4] border border-[#E8DFD1] p-8 sm:p-10 text-center space-y-5 shadow-xl shadow-[#193226]/5">
          <div className="w-16 h-16 rounded-2xl bg-[#193226] text-white flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-[#FF986B]" />
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#3E5C48] font-bold">
              Pedido Registrado
            </p>
            <h1 className="font-display font-extrabold text-3xl text-[#193226] mt-1">
              {confirmedOrder.order_number}
            </h1>
            <p className="text-sm text-[#555C57] mt-2">
              Seu pedido foi salvo com segurança em nosso sistema e o estoque dos itens foi reservado.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E8DFD1] p-5 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#555C57]">Subtotal</span>
              <span className="font-semibold">
                {formatBRL(confirmedOrder.subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#555C57]">Entrega</span>
              <span className="font-semibold">
                {confirmedOrder.shipping_cost === 0
                  ? "Grátis"
                  : formatBRL(confirmedOrder.shipping_cost)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#193226] pt-2 border-t border-[#E8DFD1]">
              <span>Total do pedido</span>
              <span>{formatBRL(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F4EFE6] border border-[#E8DFD1] p-4 text-left flex items-start gap-3 text-xs text-[#193226]">
            <Info className="w-4 h-4 text-[#E45A24] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Status da cobrança: {paymentStatus.label}</p>
              <p className="text-[#555C57] mt-0.5 leading-relaxed">
                {confirmedOrder.payment_message}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                waText
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#1F7A4D] hover:bg-[#19633E] text-white text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Confirmar pelo WhatsApp
            </a>
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#193226] hover:bg-[#274736] text-white text-sm font-bold transition-colors"
            >
              Voltar à loja
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-28">
      <div className="mb-8">
        <Link
          href="/#catalogo"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#193226] hover:text-[#E45A24]"
        >
          <ArrowLeft className="w-4 h-4" />
          Continuar comprando
        </Link>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#193226] mt-3">
          Finalizar Compra
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl bg-[#FAF8F4] border border-[#E8DFD1] p-12 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-[#193226]/60 mx-auto" />
          <h2 className="font-display font-bold text-xl text-[#193226]">
            Seu carrinho está vazio
          </h2>
          <p className="text-sm text-[#555C57]">
            Adicione produtos ao carrinho para concluir seu pedido.
          </p>
          <Link
            href="/#catalogo"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#193226] text-white text-sm font-bold"
          >
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Dados do Cliente */}
            <section className="rounded-3xl bg-[#FAF8F4] border border-[#E8DFD1] p-6 sm:p-8 space-y-4">
              <h2 className="font-display font-bold text-xl text-[#193226]">
                1. Dados do comprador
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                    Nome completo *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: Maria Clara Almeida"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                    E-mail *
                  </label>
                  <input
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                    WhatsApp / Telefone *
                  </label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="(85) 99999-9999"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                    CPF ou CNPJ (para Nota Fiscal) *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerDocument}
                    onChange={(e) => setCustomerDocument(e.target.value)}
                    placeholder="000.000.000-00"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Entrega ou Retirada */}
            <section className="rounded-3xl bg-[#FAF8F4] border border-[#E8DFD1] p-6 sm:p-8 space-y-5">
              <h2 className="font-display font-bold text-xl text-[#193226]">
                2. Entrega ou retirada
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("delivery")}
                  className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    deliveryMethod === "delivery"
                      ? "bg-white border-[#193226] ring-2 ring-[#193226]/15"
                      : "bg-white/60 border-[#E8DFD1]"
                  }`}
                >
                  <Truck className="w-5 h-5 text-[#193226] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#193226]">
                      Entrega no endereço
                    </p>
                    <p className="text-xs text-[#555C57] mt-0.5">
                      {subtotal >= settings.free_shipping_threshold
                        ? "Frete grátis aplicado!"
                        : `Frete fixo ${formatBRL(settings.shipping_flat_rate)}`}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod("pickup")}
                  className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    deliveryMethod === "pickup"
                      ? "bg-white border-[#193226] ring-2 ring-[#193226]/15"
                      : "bg-white/60 border-[#E8DFD1]"
                  }`}
                >
                  <Store className="w-5 h-5 text-[#193226] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#193226]">
                      Retirar na loja SERTÃO
                    </p>
                    <p className="text-xs text-[#555C57] mt-0.5">
                      Grátis · {settings.address}
                    </p>
                  </div>
                </button>
              </div>

              {deliveryMethod === "delivery" && (
                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 pt-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                      CEP *
                    </label>
                    <input
                      required
                      type="text"
                      value={cep}
                      onChange={(e) => setCep(e.target.value)}
                      placeholder="60000-000"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                      Rua / Avenida *
                    </label>
                    <input
                      required
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Rua das Palmeiras"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                      Número *
                    </label>
                    <input
                      required
                      type="text"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="120"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                      Complemento / Bairro
                    </label>
                    <input
                      type="text"
                      value={complement}
                      onChange={(e) => setComplement(e.target.value)}
                      placeholder="Apto 302 · Aldeota"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                      Cidade *
                    </label>
                    <input
                      required
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Fortaleza"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                      Estado (UF) *
                    </label>
                    <input
                      required
                      type="text"
                      maxLength={2}
                      value={stateUf}
                      onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                      placeholder="CE"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5">
                  Observações da obra / entrega (opcional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Entregar no portão de serviço, falar com encarregado João."
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
                />
              </div>
            </section>

            {/* Integração de Pagamento Transparente */}
            <section className="rounded-3xl bg-[#F4EFE6] border border-[#E8DFD1] p-6 sm:p-8 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-5 h-5 text-[#193226]" />
                  <h2 className="font-display font-bold text-lg text-[#193226]">
                    3. Integração de Pagamento
                  </h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    paymentStatus.configured
                      ? "bg-[#193226] text-white"
                      : "bg-white text-[#E45A24] border border-[#E45A24]/30"
                  }`}
                >
                  {paymentStatus.label}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#555C57] leading-relaxed">
                {paymentStatus.message}
              </p>
              {!paymentStatus.configured && (
                <p className="text-xs font-mono text-[#193226] bg-white/80 rounded-xl px-3.5 py-2.5 border border-[#E8DFD1]">
                  Variáveis esperadas para ativação real:{" "}
                  {paymentStatus.missingEnvVars.join(", ")}
                </p>
              )}
            </section>
          </div>

          {/* Right Summary */}
          <aside className="lg:col-span-5 rounded-3xl bg-[#FAF8F4] border border-[#E8DFD1] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
            <h2 className="font-display font-bold text-xl text-[#193226]">
              Resumo do Pedido
            </h2>

            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-3.5 p-3 rounded-2xl bg-white border border-[#E8DFD1]"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#F4EFE6]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#1B1E1C] line-clamp-2">
                      {item.name}
                    </p>
                    <p className="text-xs font-bold text-[#193226] mt-1">
                      {formatBRL(item.price * item.quantity)}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-[#E8DFD1] rounded-lg">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="p-1 text-[#555C57] cursor-pointer"
                          aria-label="Diminuir"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          className="p-1 text-[#555C57] disabled:opacity-40 cursor-pointer"
                          aria-label="Aumentar"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-[11px] text-[#555C57] hover:text-[#E45A24] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remover
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#E8DFD1] text-sm">
              <div className="flex justify-between text-[#555C57]">
                <span>Subtotal</span>
                <span>{formatBRL(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#555C57]">
                <span>Frete</span>
                <span>
                  {shippingCost === 0 ? "Grátis" : formatBRL(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[#193226] pt-2 border-t border-[#E8DFD1]">
                <span>Total</span>
                <span>{formatBRL(total)}</span>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-[#E45A24]/10 border border-[#E45A24]/30 px-4 py-3 text-xs font-semibold text-[#C94816]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 rounded-full bg-[#193226] hover:bg-[#274736] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-xl shadow-[#193226]/20 disabled:opacity-60 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {submitting
                ? "Registrando pedido..."
                : paymentStatus.configured
                  ? "Confirmar pedido e pagar"
                  : "Registrar pedido (Aguardando pagamento)"}
            </button>
          </aside>
        </form>
      )}
    </div>
  );
}
