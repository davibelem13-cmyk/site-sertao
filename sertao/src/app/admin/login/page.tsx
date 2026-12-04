"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, LogIn } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Credenciais inválidas.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erro de conexão ao autenticar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link href="/" className="inline-block">
            <BrandLogo variant="dark" size="lg" />
          </Link>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#3E5C48] font-bold">
            Painel Administrativo Protegido
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-3xl bg-white border border-[#E8DFD1] p-7 sm:p-8 shadow-xl shadow-[#193226]/5 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8DFD1]">
            <Lock className="w-5 h-5 text-[#193226]" />
            <h1 className="font-display font-bold text-xl text-[#193226]">
              Acesso Restrito
            </h1>
          </div>

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5"
            >
              E-mail administrativo
            </label>
            <input
              id="admin-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@sertao.com.br"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold uppercase tracking-wider text-[#555C57] mb-1.5"
            >
              Senha
            </label>
            <input
              id="admin-password"
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] focus:border-[#193226] focus:outline-none text-sm"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#E45A24]/10 border border-[#E45A24]/30 px-4 py-3 text-xs font-semibold text-[#C94816]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-5 rounded-full bg-[#193226] hover:bg-[#274736] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {loading ? "Entrando..." : "Entrar no Painel"}
          </button>

          <p className="text-[11px] text-[#555C57] text-center leading-relaxed pt-1">
            Autenticação protegida por cookie assinado HttpOnly. Defina{" "}
            <code className="font-mono">ADMIN_INITIAL_EMAIL</code> e{" "}
            <code className="font-mono">ADMIN_INITIAL_PASSWORD</code> no ambiente de produção.
          </p>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#193226] hover:text-[#E45A24]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar para a loja virtual
          </Link>
        </div>
      </div>
    </div>
  );
}
