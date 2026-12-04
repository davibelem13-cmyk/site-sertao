import React from "react";
import { CheckoutClient } from "@/components/CheckoutClient";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getCategories, getStoreSettings } from "@/lib/catalog";
import { getPaymentProviderStatus } from "@/lib/payment";

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  const categories = getCategories();
  const settings = getStoreSettings();
  const paymentStatus = getPaymentProviderStatus();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <CheckoutClient settings={settings} paymentStatus={paymentStatus} />
      </main>
      <Footer categories={categories} settings={settings} />
    </div>
  );
}
