import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { slugify } from "@/lib/format";

const categorySchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().min(4).max(300),
  image_url: z.string().min(1).max(300).default("/images/products/cat-construcao.jpg"),
  sort_order: z.coerce.number().int().min(0).default(99),
});

export async function GET() {
  try {
    return NextResponse.json({ categories: getCategories() });
  } catch (error) {
    console.error("Categories GET error:", error);
    return NextResponse.json({ error: "Erro ao listar categorias." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = getDb();
    let baseSlug = slugify(parsed.data.name) || "categoria";
    const exists = db
      .prepare("SELECT id FROM categories WHERE slug = ?")
      .get(baseSlug) as { id: number } | undefined;
    if (exists) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const result = db
      .prepare(`
        INSERT INTO categories (name, slug, description, image_url, sort_order)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(
        parsed.data.name.trim(),
        baseSlug,
        parsed.data.description.trim(),
        parsed.data.image_url.trim(),
        parsed.data.sort_order
      );

    revalidatePath("/");
    const created = db
      .prepare("SELECT * FROM categories WHERE id = ?")
      .get(Number(result.lastInsertRowid));
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("Categories POST error:", error);
    return NextResponse.json({ error: "Erro ao criar categoria." }, { status: 500 });
  }
}
