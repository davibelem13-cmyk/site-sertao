"use client";

import React, { useState } from "react";
import { MessageCircle, X, FileSpreadsheet, HelpCircle, PackageSearch, PhoneCall } from "lucide-react";

interface WhatsAppButtonProps {
  whatsappNumber: string;
  storeName?: string;
}

export function WhatsAppButton({
  whatsappNumber,
  storeName = "SERTÃO",
}: WhatsAppButtonProps) {
  const [open, setOpen] = useState(false);

  const cleanNumber = whatsappNumber.replace(/\D/g, "") || "5585999990000";

  const buildLink = (text: string) =>
    `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;

  const quickActions = [
    {
      label: "Tirar dúvidas técnicas",
      icon: HelpCircle,
      message: `Olá ${storeName}! Gostaria de tirar uma dúvida sobre produtos para minha obra.`,
    },
    {
      label: "Consultar disponibilidade",
      icon: PackageSearch,
      message: `Olá ${storeName}! Gostaria de consultar a disponibilidade de itens em estoque.`,
    },
    {
      label: "Solicitar orçamento",
      icon: FileSpreadsheet,
      message: `Olá ${storeName}! Gostaria de solicitar um orçamento de materiais para construção/reforma.`,
    },
    {
      label: "Falar com consultor",
      icon: PhoneCall,
      message: `Olá ${storeName}! Preciso falar com um consultor da loja.`,
    },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-76 sm:w-80 rounded-2xl bg-white border border-[#E8DFD1] shadow-2xl overflow-hidden">
          <div className="bg-[#193226] text-white px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="font-display font-bold text-sm tracking-wide">
                Atendimento {storeName}
              </p>
              <p className="text-[11px] text-[#E8DFD1]/85">
                Resposta rápida pelo WhatsApp
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Fechar menu WhatsApp"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 space-y-1.5 bg-[#FAF8F4]">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <a
                  key={action.label}
                  href={buildLink(action.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white border border-[#E8DFD1] hover:border-[#193226] hover:bg-[#F4EFE6] text-sm font-medium text-[#1B1E1C] transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#193226] shrink-0" />
                  <span>{action.label}</span>
                </a>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group flex items-center gap-2.5 rounded-full bg-[#1F7A4D] hover:bg-[#19633E] text-white px-4 py-3.5 shadow-xl shadow-[#193226]/25 transition-all hover:scale-[1.03] cursor-pointer"
        aria-label="Atendimento via WhatsApp"
      >
        <MessageCircle className="w-5 h-5 fill-white/15" />
        <span className="hidden sm:inline text-sm font-semibold pr-1">
          WhatsApp
        </span>
      </button>
    </div>
  );
}
