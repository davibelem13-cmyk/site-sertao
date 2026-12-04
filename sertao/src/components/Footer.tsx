import React from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Category, StoreSettings } from "@/lib/types";
import { BrandLogo } from "./BrandLogo";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./SocialIcons";

interface FooterProps {
  categories: Category[];
  settings: StoreSettings;
}

export function Footer({ categories, settings }: FooterProps) {
  return (
    <footer className="bg-[#14261D] text-[#FAF8F4] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo variant="light" size="md" />
            <p className="text-sm text-[#E8DFD1]/80 leading-relaxed">
              Da estrutura aos acabamentos arquitetônicos: curadoria completa em materiais de construção, elétrica, hidráulica, ferramentas e utilidades para transformar cada ambiente.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram da Sertão"
                  className="p-2.5 rounded-full bg-white/8 hover:bg-[#E45A24] transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook da Sertão"
                  className="p-2.5 rounded-full bg-white/8 hover:bg-[#E45A24] transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube da Sertão"
                  className="p-2.5 rounded-full bg-white/8 hover:bg-[#E45A24] transition-colors"
                >
                  <YoutubeIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-[#E8DFD1] mb-4">
              Categorias
            </h3>
            <ul className="grid grid-cols-1 gap-2 text-sm text-[#E8DFD1]/75">
              {categories.slice(0, 10).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/?category=${cat.slug}#catalogo`}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-[#E8DFD1] mb-4">
              Atendimento & Institucional
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E8DFD1]/75">
              <li>
                <Link href="/#universo" className="hover:text-white transition-colors">
                  Universo Sertão
                </Link>
              </li>
              <li>
                <Link href="/#ofertas" className="hover:text-white transition-colors">
                  Ofertas em destaque
                </Link>
              </li>
              <li>
                <Link href="/#sobre" className="hover:text-white transition-colors">
                  Nossa história
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-white transition-colors">
                  Finalizar pedido
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className="hover:text-white transition-colors">
                  Política de privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos" className="hover:text-white transition-colors">
                  Termos de uso
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Área administrativa
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3.5 text-sm text-[#E8DFD1]/80">
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-[#E8DFD1] mb-4">
              Contato & Loja Física
            </h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#E45A24] shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-medium">{settings.address}</p>
                <p>{settings.city_state}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#E45A24] shrink-0" />
              <span>{settings.phone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#E45A24] shrink-0" />
              <span className="break-all">{settings.email}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#E45A24] shrink-0 mt-0.5" />
              <span>{settings.opening_hours}</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8DFD1]/60">
          <p>
            © {new Date().getFullYear()} {settings.store_name} — Materiais de Construção, Ferramentas & Casa. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacidade" className="hover:text-white transition-colors">
              Privacidade
            </Link>
            <Link href="/termos" className="hover:text-white transition-colors">
              Termos de uso
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
