import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    const row = db.prepare("SELECT COUNT(*) as products FROM products").get() as {
      products: number;
    };
    return NextResponse.json({ ok: true, products: row.products });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
