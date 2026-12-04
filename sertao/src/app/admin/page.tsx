import React from "react";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { getAdminSession } from "@/lib/auth";
import {
  getCategories,
  getOrders,
  getProducts,
  getStoreSettings,
} from "@/lib/catalog";
import { getPaymentProviderStatus } from "@/lib/payment";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const products = getProducts({ includeInactive: true, sort: "newest" });
  const categories = getCategories();
  const orders = getOrders();
  const settings = getStoreSettings();
  const paymentStatus = getPaymentProviderStatus();

  return (
    <AdminDashboardClient
      adminName={session.name}
      adminEmail={session.email}
      initialProducts={products}
      initialCategories={categories}
      initialOrders={orders}
      initialSettings={settings}
      paymentStatus={paymentStatus}
    />
  );
}
