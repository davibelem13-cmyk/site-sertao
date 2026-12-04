import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

const updateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  description: z.string().min(4).max(300).optional(),
  image_url: z.string().min(1).max(300).optional(),
  sort_order: z.coerce.number().int().min(0).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const catId = Number(id);
    if (!Number.isInteger(catId) || catId <= 0) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const db = getDb();
    const current = db
      .prepare("SELECT * FROM categories WHERE id = ?")
      .get(catId) as
      | {
          id: number;
          name: string;
          description: string;
          image_url: string;
          sort_order: number;
        }
      | undefined;

    if (!current) {
      return NextResponse.json({ error: "Categoria não encontrada." }, { status: 404 });
    }

    db.prepare(`
      UPDATE categories
      SET name = ?, description = ?, image_url = ?, sort_order = ?
      WHERE id = ?
    `).run(
      parsed.data.name ?? current.name,
      parsed.data.description ?? current.description,
      parsed.data.image_url ?? current.image_url,
      parsed.data.sort_order ?? current.sort_order,
      catId
    );

    revalidatePath("/");
    const updated = db.prepare("SELECT * FROM categories WHERE id = ?").get(catId);
    return NextResponse.json({ category: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("Category PATCH error:", error);
    return NextResponse.json({ error: "Erro ao atualizar categoria." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const catId = Number(id);
    if (!Number.isInteger(catId) || catId <= 0) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const db = getDb();
    const linked = db
      .prepare("SELECT COUNT(*) as count FROM products WHERE category_id = ?")
      .get(catId) as { count: number };
    if (linked.count > 0) {
      return NextResponse.json(
        {
          error:
            "Existem produtos vinculados a esta categoria. Reatribua ou remova os produtos antes.",
        },
        { status: 409 }
      );
    }

    db.prepare("DELETE FROM categories WHERE id = ?").run(catId);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("Category DELETE error:", error);
    return NextResponse.json({ error: "Erro ao excluir categoria." }, { status: 500 });
  }
}
