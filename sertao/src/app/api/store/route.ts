import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getBrands, getCategories, getStoreSettings } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { getPaymentProviderStatus } from "@/lib/payment";

const settingsSchema = z.object({
  store_name: z.string().min(2).max(60).optional(),
  tagline: z.string().min(4).max(160).optional(),
  whatsapp_number: z.string().min(8).max(24).optional(),
  phone: z.string().min(6).max(32).optional(),
  email: z.string().email().optional(),
  address: z.string().min(4).max(180).optional(),
  city_state: z.string().min(4).max(120).optional(),
  opening_hours: z.string().min(4).max(140).optional(),
  history_title: z.string().min(4).max(140).optional(),
  history_text: z.string().min(10).max(1200).optional(),
  instagram_url: z.string().max(240).optional(),
  facebook_url: z.string().max(240).optional(),
  youtube_url: z.string().max(240).optional(),
  free_shipping_threshold: z.coerce.number().min(0).optional(),
  shipping_flat_rate: z.coerce.number().min(0).optional(),
});

export async function GET() {
  try {
    return NextResponse.json({
      settings: getStoreSettings(),
      categories: getCategories(),
      brands: getBrands(),
      paymentStatus: getPaymentProviderStatus(),
    });
  } catch (error) {
    console.error("Store GET error:", error);
    return NextResponse.json({ error: "Erro ao carregar loja." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO store_settings (key, value, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `);

    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) {
        stmt.run(key, String(value));
      }
    }

    revalidatePath("/");
    revalidatePath("/checkout");
    return NextResponse.json({ settings: getStoreSettings() });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("Store PATCH error:", error);
    return NextResponse.json({ error: "Erro ao atualizar configurações." }, { status: 500 });
  }
}
