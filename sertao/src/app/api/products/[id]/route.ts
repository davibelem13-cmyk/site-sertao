import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getProductById } from "@/lib/catalog";
import { getDb } from "@/lib/db";

const updateProductSchema = z.object({
  category_id: z.coerce.number().int().positive().optional(),
  name: z.string().min(3).max(160).optional(),
  brand: z.string().min(1).max(80).optional(),
  short_description: z.string().min(4).max(220).optional(),
  description: z.string().min(4).max(3000).optional(),
  price: z.coerce.number().positive().optional(),
  compare_at_price: z.coerce.number().positive().nullable().optional(),
  installments_max: z.coerce.number().int().min(1).max(12).optional(),
  stock: z.coerce.number().int().min(0).optional(),
  image_url: z.string().min(1).max(400).optional(),
  specs: z.record(z.string(), z.string()).optional(),
  is_offer: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const prodId = Number(id);
  if (!Number.isInteger(prodId) || prodId <= 0) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }
  const product = getProductById(prodId);
  if (!product) {
    return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const prodId = Number(id);
    if (!Number.isInteger(prodId) || prodId <= 0) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const existing = getProductById(prodId);
    if (!existing) {
      return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const nextPrice = d.price ?? existing.price;
    const nextCompare =
      d.compare_at_price !== undefined
        ? d.compare_at_price && d.compare_at_price > nextPrice
          ? d.compare_at_price
          : null
        : existing.compare_at_price;
    const nextImage = d.image_url?.trim() || existing.image_url;

    const db = getDb();
    db.prepare(`
      UPDATE products
      SET category_id = ?,
          name = ?,
          brand = ?,
          short_description = ?,
          description = ?,
          price = ?,
          compare_at_price = ?,
          installments_max = ?,
          stock = ?,
          image_url = ?,
          gallery_json = ?,
          specs_json = ?,
          is_offer = ?,
          is_featured = ?,
          is_active = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      d.category_id ?? existing.category_id,
      d.name?.trim() ?? existing.name,
      d.brand?.trim() ?? existing.brand,
      d.short_description?.trim() ?? existing.short_description,
      d.description?.trim() ?? existing.description,
      nextPrice,
      nextCompare,
      d.installments_max ?? existing.installments_max,
      d.stock ?? existing.stock,
      nextImage,
      JSON.stringify([nextImage]),
      JSON.stringify(d.specs ?? existing.specs),
      (d.is_offer ?? existing.is_offer) ? 1 : 0,
      (d.is_featured ?? existing.is_featured) ? 1 : 0,
      (d.is_active ?? existing.is_active) ? 1 : 0,
      prodId
    );

    revalidatePath("/");
    revalidatePath(`/produto/${existing.slug}`);
    return NextResponse.json({ product: getProductById(prodId) });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("Product PATCH error:", error);
    return NextResponse.json({ error: "Erro ao atualizar produto." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const prodId = Number(id);
    if (!Number.isInteger(prodId) || prodId <= 0) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const db = getDb();
    db.prepare("DELETE FROM products WHERE id = ?").run(prodId);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("Product DELETE error:", error);
    return NextResponse.json({ error: "Erro ao excluir produto." }, { status: 500 });
  }
}
