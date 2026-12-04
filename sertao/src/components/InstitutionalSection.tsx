"use client";

import React from "react";
import {
  Award,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./SocialIcons";

interface InstitutionalSectionProps {
  settings: StoreSettings;
}

export function InstitutionalSection({ settings }: InstitutionalSectionProps) {
  return (
    <section
      id="sobre"
      className="bg-white py-20 sm:py-28 border-b border-[#E8DFD1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Editorial Visual & Pillars */}
          <div className="lg:col-span-6 space-y-6">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-[#F4EFE6] shadow-xl shadow-[#193226]/8">
              <img
                src="/images/editorial/universe-construction.jpg"
                alt="Showroom e materiais arquitetônicos SERTÃO"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-[#193226]/92 backdrop-blur-md text-white p-5 border border-white/10">
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF986B]">
                  Parceira da sua obra
                </p>
                <p className="font-display font-bold text-lg mt-1">
                  Atendimento técnico especializado do projeto à entrega
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E8DFD1]">
                <Award className="w-5 h-5 text-[#193226] mb-2" />
                <p className="font-display font-bold text-sm text-[#193226]">
                  Marcas Líderes
                </p>
                <p className="text-xs text-[#555C57] mt-0.5">
                  Procedência e garantia oficial
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E8DFD1]">
                <Truck className="w-5 h-5 text-[#193226] mb-2" />
                <p className="font-display font-bold text-sm text-[#193226]">
                  Logística Ágil
                </p>
                <p className="text-xs text-[#555C57] mt-0.5">
                  Entrega ou retirada expressa
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E8DFD1]">
                <ShieldCheck className="w-5 h-5 text-[#193226] mb-2" />
                <p className="font-display font-bold text-sm text-[#193226]">
                  Suporte Próximo
                </p>
                <p className="text-xs text-[#555C57] mt-0.5">
                  Consultoria em cada etapa
                </p>
              </div>
            </div>
          </div>

          {/* Story & Contact Data (Editable from Admin) */}
          <div className="lg:col-span-6 space-y-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3E5C48] mb-3">
                Sobre a {settings.store_name}
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#193226] tracking-tight leading-[1.08]">
                {settings.history_title}
              </h2>
            </div>

            <p className="text-base text-[#555C57] leading-relaxed">
              {settings.history_text}
            </p>

            <div className="rounded-2xl bg-[#FAF8F4] border border-[#E8DFD1] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#E45A24] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#555C57]">
                    Endereço da Loja
                  </p>
                  <p className="text-sm font-semibold text-[#193226] mt-0.5">
                    {settings.address}
                  </p>
                  <p className="text-xs text-[#555C57]">{settings.city_state}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8DFD1]">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#E45A24] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#555C57]">
                      Telefone & Televendas
                    </p>
                    <p className="text-sm font-semibold text-[#193226] mt-0.5">
                      {settings.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#E45A24] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#555C57]">
                      Horário de Funcionamento
                    </p>
                    <p className="text-sm font-semibold text-[#193226] mt-0.5">
                      {settings.opening_hours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E8DFD1] flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#555C57]">
                  Redes Sociais
                </span>
                <div className="flex items-center gap-2.5">
                  {settings.instagram_url && (
                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E8DFD1] hover:border-[#193226] text-xs font-semibold text-[#193226] transition-colors"
                    >
                      <InstagramIcon className="w-3.5 h-3.5" />
                      Instagram
                    </a>
                  )}
                  {settings.facebook_url && (
                    <a
                      href={settings.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E8DFD1] hover:border-[#193226] text-xs font-semibold text-[#193226] transition-colors"
                    >
                      <FacebookIcon className="w-3.5 h-3.5" />
                      Facebook
                    </a>
                  )}
                  {settings.youtube_url && (
                    <a
                      href={settings.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E8DFD1] hover:border-[#193226] text-xs font-semibold text-[#193226] transition-colors"
                    >
                      <YoutubeIcon className="w-3.5 h-3.5" />
                      YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
