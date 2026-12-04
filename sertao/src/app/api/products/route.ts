import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { getProductById, getProducts } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { slugify } from "@/lib/format";

const createProductSchema = z.object({
  category_id: z.coerce.number().int().positive(),
  name: z.string().min(3).max(160),
  sku: z.string().min(2).max(40).optional(),
  brand: z.string().min(1).max(80).default("Sertão Pro"),
  short_description: z.string().min(4).max(220),
  description: z.string().min(4).max(3000),
  price: z.coerce.number().positive(),
  compare_at_price: z.coerce.number().positive().nullable().optional(),
  installments_max: z.coerce.number().int().min(1).max(12).default(10),
  stock: z.coerce.number().int().min(0).default(10),
  image_url: z.string().min(1).max(400),
  specs: z.record(z.string(), z.string()).optional(),
  is_offer: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const includeInactive = url.searchParams.get("includeInactive") === "1";
    const session = includeInactive ? await getAdminSession() : null;

    const minPriceParam = url.searchParams.get("minPrice");
    const maxPriceParam = url.searchParams.get("maxPrice");

    const products = getProducts({
      search: url.searchParams.get("q") || undefined,
      categorySlug: url.searchParams.get("category") || undefined,
      brand: url.searchParams.get("brand") || undefined,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      inStockOnly: url.searchParams.get("inStock") === "1",
      onlyOffers: url.searchParams.get("offers") === "1",
      onlyFeatured: url.searchParams.get("featured") === "1",
      includeInactive: Boolean(includeInactive && session),
      sort:
        (url.searchParams.get("sort") as
          | "price_asc"
          | "price_desc"
          | "bestsellers"
          | "newest"
          | null) || "bestsellers",
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Products GET error:", error);
    return NextResponse.json({ error: "Erro ao carregar produtos." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados do produto inválidos.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const db = getDb();

    const categoryExists = db
      .prepare("SELECT id FROM categories WHERE id = ?")
      .get(data.category_id);
    if (!categoryExists) {
      return NextResponse.json({ error: "Categoria inválida." }, { status: 400 });
    }

    let slug = slugify(data.name) || "produto";
    const existingSlug = db.prepare("SELECT id FROM products WHERE slug = ?").get(slug);
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const sku =
      data.sku?.trim() ||
      `SRT-${Date.now().toString(36).toUpperCase()}`;

    const comparePrice =
      data.compare_at_price && data.compare_at_price > data.price
        ? data.compare_at_price
        : null;

    const result = db
      .prepare(`
        INSERT INTO products (
          category_id, name, slug, sku, brand, short_description, description,
          price, compare_at_price, installments_max, stock, image_url,
          gallery_json, specs_json, is_offer, is_featured, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        data.category_id,
        data.name.trim(),
        slug,
        sku,
        data.brand.trim(),
        data.short_description.trim(),
        data.description.trim(),
        data.price,
        comparePrice,
        data.installments_max,
        data.stock,
        data.image_url.trim(),
        JSON.stringify([data.image_url.trim()]),
        JSON.stringify(data.specs ?? {}),
        data.is_offer ? 1 : 0,
        data.is_featured ? 1 : 0,
        data.is_active ? 1 : 0
      );

    revalidatePath("/");
    const product = getProductById(Number(result.lastInsertRowid));
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("Products POST error:", error);
    return NextResponse.json({ error: "Erro ao cadastrar produto." }, { status: 500 });
  }
}
