"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  ExternalLink,
  Flame,
  FolderTree,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { calcDiscountPercent, formatBRL } from "@/lib/format";
import type {
  Category,
  Order,
  OrderStatus,
  PaymentProviderStatus,
  Product,
  StoreSettings,
} from "@/lib/types";

interface AdminDashboardClientProps {
  adminName: string;
  adminEmail: string;
  initialProducts: Product[];
  initialCategories: Category[];
  initialOrders: Order[];
  initialSettings: StoreSettings;
  paymentStatus: PaymentProviderStatus;
}

type AdminTab = "products" | "categories" | "offers" | "orders" | "settings";

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendente",
  confirmed: "Confirmado",
  preparing: "Em separação",
  shipped: "Em transporte",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

export function AdminDashboardClient({
  adminName,
  adminEmail,
  initialProducts,
  initialCategories,
  initialOrders,
  initialSettings,
  paymentStatus,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("products");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [prodSearch, setProdSearch] = useState("");

  // Product Form Modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState("");
  const [pCategoryId, setPCategoryId] = useState<number>(
    initialCategories[0]?.id || 1
  );
  const [pBrand, setPBrand] = useState("Sertão Pro");
  const [pSku, setPSku] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pComparePrice, setPComparePrice] = useState("");
  const [pInstallments, setPInstallments] = useState("10");
  const [pStock, setPStock] = useState("20");
  const [pImageUrl, setPImageUrl] = useState("/images/products/cat-construcao.jpg");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pIsOffer, setPIsOffer] = useState(false);
  const [pIsFeatured, setPIsFeatured] = useState(false);
  const [pIsActive, setPIsActive] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category Form state
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("/images/products/cat-construcao.jpg");
  const [savingCategory, setSavingCategory] = useState(false);

  // Settings saving
  const [savingSettings, setSavingSettings] = useState(false);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3200);
  };

  const notifyError = (msg: string) => {
    setFeedback(null);
    setErrorMsg(msg);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const refreshProducts = async () => {
    const res = await fetch("/api/products?includeInactive=1&sort=newest");
    const data = await res.json();
    if (res.ok) setProducts(data.products);
  };

  const refreshCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    if (res.ok) setCategories(data.categories);
  };

  const openNewProductModal = () => {
    setEditingProduct(null);
    setPName("");
    setPCategoryId(categories[0]?.id || 1);
    setPBrand("Sertão Pro");
    setPSku("");
    setPPrice("");
    setPComparePrice("");
    setPInstallments("10");
    setPStock("20");
    setPImageUrl("/images/products/cat-construcao.jpg");
    setPShortDesc("");
    setPDesc("");
    setPIsOffer(false);
    setPIsFeatured(false);
    setPIsActive(true);
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategoryId(prod.category_id);
    setPBrand(prod.brand);
    setPSku(prod.sku);
    setPPrice(String(prod.price));
    setPComparePrice(prod.compare_at_price ? String(prod.compare_at_price) : "");
    setPInstallments(String(prod.installments_max));
    setPStock(String(prod.stock));
    setPImageUrl(prod.image_url);
    setPShortDesc(prod.short_description);
    setPDesc(prod.description);
    setPIsOffer(prod.is_offer);
    setPIsFeatured(prod.is_featured);
    setPIsActive(prod.is_active);
    setProductModalOpen(true);
  };

  const handleImageUpload = async (
    file: File,
    onDone: (url: string) => void
  ) => {
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Erro ao enviar imagem.");
        return;
      }
      onDone(data.url);
      notify("Fotografia enviada com sucesso!");
    } catch {
      notifyError("Erro ao enviar arquivo.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        category_id: Number(pCategoryId),
        name: pName,
        sku: pSku || undefined,
        brand: pBrand,
        short_description: pShortDesc,
        description: pDesc,
        price: Number(pPrice),
        compare_at_price: pComparePrice ? Number(pComparePrice) : null,
        installments_max: Number(pInstallments),
        stock: Number(pStock),
        image_url: pImageUrl,
        is_offer: pIsOffer,
        is_featured: pIsFeatured,
        is_active: pIsActive,
      };

      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Erro ao salvar produto.");
        return;
      }

      await refreshProducts();
      await refreshCategories();
      setProductModalOpen(false);
      notify(
        editingProduct
          ? "Produto atualizado no catálogo!"
          : "Novo produto cadastrado e publicado na loja!"
      );
    } catch {
      notifyError("Falha ao salvar produto.");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    if (!window.confirm(`Excluir permanentemente "${prod.name}"?`)) return;
    const res = await fetch(`/api/products/${prod.id}`, { method: "DELETE" });
    if (res.ok) {
      await refreshProducts();
      await refreshCategories();
      notify(`"${prod.name}" removido do catálogo.`);
    } else {
      notifyError("Não foi possível excluir o produto.");
    }
  };

  const handleQuickPatchProduct = async (
    prodId: number,
    patch: Partial<{
      price: number;
      compare_at_price: number | null;
      stock: number;
      is_offer: boolean;
      is_active: boolean;
    }>,
    message: string
  ) => {
    const res = await fetch(`/api/products/${prodId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await refreshProducts();
      notify(message);
    } else {
      notifyError("Falha ao atualizar item.");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCategory(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catName,
          description: catDesc,
          image_url: catImage,
          sort_order: categories.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Erro ao criar categoria.");
        return;
      }
      setCatName("");
      setCatDesc("");
      await refreshCategories();
      notify("Categoria criada e exibida automaticamente na loja!");
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (!window.confirm(`Excluir a categoria "${cat.name}"?`)) return;
    const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      notifyError(data.error || "Erro ao excluir categoria.");
      return;
    }
    await refreshCategories();
    notify("Categoria removida.");
  };

  const handleOrderStatusChange = async (
    orderId: number,
    status: OrderStatus
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_status: status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: status } : o))
      );
      notify("Status do pedido atualizado.");
    } else {
      notifyError("Não foi possível atualizar o status.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Erro ao salvar configurações.");
        return;
      }
      setSettings(data.settings);
      notify("Configurações da loja atualizadas!");
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!prodSearch.trim()) return true;
    const q = prodSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
    );
  });

  const offerProducts = products.filter((p) => p.is_offer);
  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1B1E1C]">
      {/* Top Bar */}
      <header className="bg-[#193226] text-white border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo variant="light" size="sm" />
            <span className="hidden sm:inline-block h-5 w-px bg-white/20" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#FF986B]">
              Painel Administrativo
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs text-[#E8DFD1]/80">
              {adminName} ({adminEmail})
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
            >
              Ver loja
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#E45A24] hover:bg-[#C94816] text-xs font-bold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-[#E8DFD1] p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#555C57]">
              Produtos cadastrados
            </p>
            <p className="font-display font-extrabold text-3xl text-[#193226] mt-1">
              {products.length}
            </p>
            <p className="text-xs text-[#555C57] mt-1">
              Em {categories.length} categorias
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E8DFD1] p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#555C57]">
              Ofertas ativas
            </p>
            <p className="font-display font-extrabold text-3xl text-[#E45A24] mt-1">
              {offerProducts.length}
            </p>
            <p className="text-xs text-[#555C57] mt-1">
              Destacadas na vitrine
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E8DFD1] p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#555C57]">
              Pedidos registrados
            </p>
            <p className="font-display font-extrabold text-3xl text-[#193226] mt-1">
              {orders.length}
            </p>
            <p className="text-xs text-[#555C57] mt-1">
              Volume: {formatBRL(totalRevenue)}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E8DFD1] p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#555C57]">
              Estoque baixo / Pagamento
            </p>
            <p className="font-display font-extrabold text-3xl text-[#193226] mt-1">
              {lowStockCount}
            </p>
            <p className="text-xs text-[#555C57] mt-1 truncate">
              Gateway:{" "}
              {paymentStatus.configured
                ? paymentStatus.label
                : "Aguardando credenciais"}
            </p>
          </div>
        </div>

        {/* Feedback banners */}
        {feedback && (
          <div className="rounded-xl bg-[#193226] text-white px-4 py-3 text-sm font-medium flex items-center gap-2">
            <Check className="w-4 h-4 text-[#FF986B]" />
            <span>{feedback}</span>
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl bg-[#E45A24]/15 border border-[#E45A24]/40 text-[#C94816] px-4 py-3 text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E8DFD1] pb-3">
          {[
            { id: "products", label: "Produtos & Estoque", icon: Package },
            { id: "categories", label: "Categorias", icon: FolderTree },
            { id: "offers", label: "Gerenciar Ofertas", icon: Flame },
            { id: "orders", label: "Pedidos", icon: ShoppingCart },
            { id: "settings", label: "Loja & WhatsApp", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#193226] text-white"
                    : "bg-white border border-[#E8DFD1] text-[#555C57] hover:text-[#193226]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: PRODUCTS */}
        {tab === "products" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#555C57] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Filtrar produtos por nome, SKU ou marca..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E8DFD1] text-sm focus:border-[#193226] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={openNewProductModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#193226] hover:bg-[#274736] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Cadastrar novo produto
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8DFD1] overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF8F4] border-b border-[#E8DFD1] text-xs uppercase text-[#555C57]">
                  <tr>
                    <th className="py-3.5 px-4">Produto</th>
                    <th className="py-3.5 px-4">Categoria</th>
                    <th className="py-3.5 px-4">Preço (R$)</th>
                    <th className="py-3.5 px-4">Estoque</th>
                    <th className="py-3.5 px-4">Oferta</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFD1]">
                  {filteredProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#FAF8F4]/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[230px]">
                          <img
                            src={prod.image_url}
                            alt={prod.name}
                            className="w-12 h-12 rounded-xl object-cover bg-[#F4EFE6] shrink-0"
                          />
                          <div>
                            <p className="font-bold text-[#1B1E1C] line-clamp-1">
                              {prod.name}
                            </p>
                            <p className="text-xs font-mono text-[#555C57]">
                              {prod.sku} · {prod.brand}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-[#3E5C48]">
                        {prod.category_name}
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          step="0.01"
                          defaultValue={prod.price}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val > 0 && val !== prod.price) {
                              handleQuickPatchProduct(
                                prod.id,
                                { price: val },
                                `Preço de "${prod.name}" atualizado.`
                              );
                            }
                          }}
                          className="w-28 px-2.5 py-1.5 rounded-lg border border-[#E8DFD1] text-sm font-bold text-[#193226]"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min="0"
                          defaultValue={prod.stock}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val >= 0 && val !== prod.stock) {
                              handleQuickPatchProduct(
                                prod.id,
                                { stock: val },
                                `Estoque de "${prod.name}" atualizado.`
                              );
                            }
                          }}
                          className="w-20 px-2.5 py-1.5 rounded-lg border border-[#E8DFD1] text-sm font-semibold"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickPatchProduct(
                              prod.id,
                              { is_offer: !prod.is_offer },
                              prod.is_offer
                                ? "Removido das ofertas."
                                : "Marcado como oferta!"
                            )
                          }
                          className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                            prod.is_offer
                              ? "bg-[#E45A24] text-white"
                              : "bg-[#F4EFE6] text-[#555C57]"
                          }`}
                        >
                          {prod.is_offer ? "Em oferta" : "Normal"}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditProductModal(prod)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E8DFD1] hover:border-[#193226] text-xs font-semibold mr-2 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E45A24]/30 text-[#E45A24] hover:bg-[#E45A24] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CATEGORIES */}
        {tab === "categories" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateCategory}
              className="lg:col-span-4 rounded-2xl bg-white border border-[#E8DFD1] p-6 space-y-4"
            >
              <h2 className="font-display font-bold text-lg text-[#193226]">
                Nova Categoria
              </h2>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Nome *
                </label>
                <input
                  required
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Ex: Jardinagem & Área Externa"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Breve descrição *
                </label>
                <textarea
                  required
                  rows={3}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Descrição exibida no card da categoria..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Fotografia da categoria
                </label>
                <div className="flex gap-2">
                  <input
                    required
                    type="text"
                    value={catImage}
                    onChange={(e) => setCatImage(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-xs font-mono"
                  />
                  <label className="px-3 py-2 rounded-xl bg-[#193226] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    Enviar
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f, setCatImage);
                      }}
                    />
                  </label>
                </div>
              </div>
              <button
                type="submit"
                disabled={savingCategory}
                className="w-full py-3 rounded-full bg-[#193226] hover:bg-[#274736] text-white text-sm font-bold cursor-pointer"
              >
                {savingCategory ? "Salvando..." : "Criar categoria"}
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-2xl bg-white border border-[#E8DFD1] p-4 flex gap-4 items-center"
                >
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#F4EFE6]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-sm text-[#193226]">
                      {cat.name}
                    </p>
                    <p className="text-xs text-[#555C57] line-clamp-2 mt-0.5">
                      {cat.description}
                    </p>
                    <p className="text-[11px] font-mono text-[#3E5C48] mt-1">
                      {cat.product_count ?? 0} produtos vinculados
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    title="Excluir categoria"
                    className="p-2 rounded-lg text-[#555C57] hover:text-[#E45A24] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: OFFERS */}
        {tab === "offers" && (
          <div className="space-y-4">
            <p className="text-sm text-[#555C57]">
              Produtos marcados como oferta aparecem automaticamente na seção{" "}
              <strong className="text-[#193226]">
                &quot;Ofertas que fazem a diferença&quot;
              </strong>
              . Edite o preço promocional ou clique em Editar para definir o preço anterior.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((prod) => {
                const disc = calcDiscountPercent(
                  prod.price,
                  prod.compare_at_price
                );
                return (
                  <div
                    key={prod.id}
                    className={`rounded-2xl border p-4 bg-white flex flex-col justify-between gap-3 ${
                      prod.is_offer
                        ? "border-[#E45A24]/50"
                        : "border-[#E8DFD1] opacity-80"
                    }`}
                  >
                    <div className="flex gap-3">
                      <img
                        src={prod.image_url}
                        alt={prod.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div>
                        <p className="font-bold text-sm text-[#193226] line-clamp-2">
                          {prod.name}
                        </p>
                        <p className="text-xs text-[#555C57] mt-0.5">
                          Atual: <strong>{formatBRL(prod.price)}</strong>
                          {prod.compare_at_price
                            ? ` (Antes: ${formatBRL(prod.compare_at_price)})`
                            : ""}
                        </p>
                        {disc && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#E45A24] text-white text-[10px] font-bold">
                            -{disc}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#E8DFD1]">
                      <button
                        type="button"
                        onClick={() => openEditProductModal(prod)}
                        className="text-xs font-bold text-[#193226] hover:underline cursor-pointer"
                      >
                        Editar valores
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickPatchProduct(
                            prod.id,
                            { is_offer: !prod.is_offer },
                            prod.is_offer
                              ? "Oferta desativada."
                              : "Oferta ativada!"
                          )
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          prod.is_offer
                            ? "bg-[#E45A24] text-white"
                            : "bg-[#193226] text-white"
                        }`}
                      >
                        {prod.is_offer ? "Ativa (Desativar)" : "Ativar oferta"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: ORDERS */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E8DFD1] p-10 text-center text-sm text-[#555C57]">
                Nenhum pedido foi registrado ainda. Pedidos feitos no checkout aparecerão aqui em tempo real.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-white border border-[#E8DFD1] p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#E8DFD1]">
                    <div>
                      <span className="font-mono font-bold text-sm text-[#193226]">
                        {order.order_number}
                      </span>
                      <p className="text-xs text-[#555C57] mt-0.5">
                        {order.customer_name} · {order.customer_email} ·{" "}
                        {order.customer_phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display font-extrabold text-lg text-[#193226]">
                        {formatBRL(order.total)}
                      </span>
                      <select
                        value={order.order_status}
                        onChange={(e) =>
                          handleOrderStatusChange(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-xs font-bold text-[#193226]"
                      >
                        {Object.entries(ORDER_STATUS_LABELS).map(
                          ([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <p className="font-bold uppercase text-[#555C57]">
                        Itens do pedido
                      </p>
                      {order.items.map((item) => (
                        <p key={item.product_id} className="text-[#1B1E1C]">
                          {item.quantity}x {item.name} —{" "}
                          <strong>
                            {formatBRL(item.price * item.quantity)}
                          </strong>
                        </p>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold uppercase text-[#555C57]">
                        Entrega & Pagamento
                      </p>
                      <p>
                        Modalidade:{" "}
                        <strong>
                          {order.delivery_method === "pickup"
                            ? "Retirada na loja"
                            : "Entrega no endereço"}
                        </strong>
                      </p>
                      {order.delivery_method === "delivery" &&
                        order.address?.street && (
                          <p className="text-[#555C57]">
                            {order.address.street}, {order.address.number} —{" "}
                            {order.address.city}/{order.address.state} (CEP{" "}
                            {order.address.cep})
                          </p>
                        )}
                      <p>
                        Pagamento:{" "}
                        <span className="font-mono">{order.payment_status}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: STORE SETTINGS */}
        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-3xl bg-white border border-[#E8DFD1] p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8DFD1]">
              <div>
                <h2 className="font-display font-bold text-xl text-[#193226]">
                  Dados Institucionais, WhatsApp & Logística
                </h2>
                <p className="text-xs text-[#555C57] mt-0.5">
                  Todas as alterações refletem no botão flutuante do WhatsApp, seção institucional e rodapé.
                </p>
              </div>
              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-3 rounded-full bg-[#193226] hover:bg-[#274736] text-white text-sm font-bold cursor-pointer"
              >
                {savingSettings ? "Salvando..." : "Salvar configurações"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Número do WhatsApp (com DDI e DDD)
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsapp_number: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Telefone comercial
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) =>
                    setSettings({ ...settings, phone: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  E-mail de contato
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) =>
                    setSettings({ ...settings, email: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Horário de funcionamento
                </label>
                <input
                  type="text"
                  value={settings.opening_hours}
                  onChange={(e) =>
                    setSettings({ ...settings, opening_hours: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Endereço físico
                </label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) =>
                    setSettings({ ...settings, address: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Cidade / Estado / CEP
                </label>
                <input
                  type="text"
                  value={settings.city_state}
                  onChange={(e) =>
                    setSettings({ ...settings, city_state: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  História da empresa
                </label>
                <textarea
                  rows={3}
                  value={settings.history_text}
                  onChange={(e) =>
                    setSettings({ ...settings, history_text: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Pedido mínimo para frete grátis (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.free_shipping_threshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      free_shipping_threshold: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                  Taxa fixa de entrega (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.shipping_flat_rate}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      shipping_flat_rate: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                />
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Product Create/Edit Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1E1C]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl border border-[#E8DFD1] max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFD1] bg-[#FAF8F4]">
              <h2 className="font-display font-bold text-lg text-[#193226]">
                {editingProduct ? "Editar Produto" : "Cadastrar Novo Produto"}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-lg text-[#555C57] hover:text-[#193226] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Nome do produto *
                  </label>
                  <input
                    required
                    type="text"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="Ex: Torneira Misturador Cozinha Oliva"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Categoria *
                  </label>
                  <select
                    value={pCategoryId}
                    onChange={(e) => setPCategoryId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Marca *
                  </label>
                  <input
                    required
                    type="text"
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Preço atual (R$) *
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Preço anterior (Opcional — Oferta)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={pComparePrice}
                    onChange={(e) => setPComparePrice(e.target.value)}
                    placeholder="Deixe vazio se não houver"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Estoque disponível *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Parcelas máximas sem juros
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    max="12"
                    value={pInstallments}
                    onChange={(e) => setPInstallments(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Fotografia do produto *
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      required
                      type="text"
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-xs font-mono"
                    />
                    <label className="px-4 py-2.5 rounded-xl bg-[#193226] hover:bg-[#274736] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingImage ? "Enviando..." : "Upload foto"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImageUpload(f, setPImageUrl);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Resumo curto *
                  </label>
                  <input
                    required
                    type="text"
                    value={pShortDesc}
                    onChange={(e) => setPShortDesc(e.target.value)}
                    placeholder="Frase objetiva exibida na página do produto"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-[#555C57] mb-1">
                    Descrição completa *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8DFD1] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsOffer}
                    onChange={(e) => setPIsOffer(e.target.checked)}
                    className="w-4 h-4 accent-[#E45A24]"
                  />
                  Destacar em Ofertas
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsFeatured}
                    onChange={(e) => setPIsFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#193226]"
                  />
                  Produto em destaque
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsActive}
                    onChange={(e) => setPIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#193226]"
                  />
                  Publicado no catálogo
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E8DFD1]">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-[#E8DFD1] text-sm font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 rounded-full bg-[#193226] hover:bg-[#274736] text-white text-sm font-bold cursor-pointer"
                >
                  {savingProduct ? "Salvando..." : "Salvar produto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
