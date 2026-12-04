import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getOrders, getStoreSettings } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { getPaymentProviderStatus } from "@/lib/payment";
import type { OrderItem } from "@/lib/types";

const createOrderSchema = z.object({
  customer_name: z.string().min(3).max(120),
  customer_email: z.string().email(),
  customer_phone: z.string().min(8).max(25),
  customer_document: z.string().min(11).max(20),
  delivery_method: z.enum(["delivery", "pickup"]),
  address: z
    .object({
      cep: z.string().max(12).optional(),
      street: z.string().max(160).optional(),
      number: z.string().max(20).optional(),
      complement: z.string().max(80).optional(),
      neighborhood: z.string().max(80).optional(),
      city: z.string().max(80).optional(),
      state: z.string().max(10).optional(),
    })
    .optional(),
  notes: z.string().max(500).optional(),
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().positive().max(999),
      })
    )
    .min(1),
});

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ orders: getOrders() });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("Orders GET error:", error);
    return NextResponse.json({ error: "Erro ao listar pedidos." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Verifique os dados do pedido.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (
      data.delivery_method === "delivery" &&
      (!data.address?.cep || !data.address?.street || !data.address?.city)
    ) {
      return NextResponse.json(
        { error: "Informe CEP, endereço e cidade para entrega." },
        { status: 400 }
      );
    }

    const db = getDb();
    const settings = getStoreSettings();
    const paymentStatus = getPaymentProviderStatus();

    db.exec("BEGIN IMMEDIATE");
    try {
      const orderItems: OrderItem[] = [];
      let subtotal = 0;

      for (const item of data.items) {
        const prod = db
          .prepare(
            "SELECT id, name, sku, price, stock, image_url, is_active FROM products WHERE id = ?"
          )
          .get(item.productId) as
          | {
              id: number;
              name: string;
              sku: string;
              price: number;
              stock: number;
              image_url: string;
              is_active: number;
            }
          | undefined;

        if (!prod || !prod.is_active) {
          throw new Error(`Produto indisponível (ID ${item.productId}).`);
        }
        if (prod.stock < item.quantity) {
          throw new Error(
            `Estoque insuficiente para "${prod.name}". Disponível: ${prod.stock}.`
          );
        }

        const linePrice = Number(prod.price);
        subtotal += linePrice * item.quantity;
        orderItems.push({
          product_id: prod.id,
          name: prod.name,
          sku: prod.sku,
          price: linePrice,
          quantity: item.quantity,
          image_url: prod.image_url,
        });

        db.prepare(
          "UPDATE products SET stock = stock - ?, sales_count = sales_count + ?, updated_at = datetime('now') WHERE id = ?"
        ).run(item.quantity, item.quantity, prod.id);
      }

      const shippingCost =
        data.delivery_method === "pickup" ||
        subtotal >= settings.free_shipping_threshold
          ? 0
          : settings.shipping_flat_rate;

      const total = Number((subtotal + shippingCost).toFixed(2));
      subtotal = Number(subtotal.toFixed(2));

      // Upsert customer
      const emailLower = data.customer_email.toLowerCase().trim();
      db.prepare(`
        INSERT INTO customers (name, email, phone, document, address_json)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(email) DO UPDATE SET
          name = excluded.name,
          phone = excluded.phone,
          document = excluded.document,
          address_json = excluded.address_json
      `).run(
        data.customer_name.trim(),
        emailLower,
        data.customer_phone.trim(),
        data.customer_document.trim(),
        JSON.stringify(data.address ?? {})
      );

      const customer = db
        .prepare("SELECT id FROM customers WHERE email = ?")
        .get(emailLower) as { id: number };

      const orderNumber = `SRT-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const insertRes = db
        .prepare(`
          INSERT INTO orders (
            order_number, customer_id, customer_name, customer_email, customer_phone,
            customer_document, delivery_method, address_json, items_json,
            subtotal, shipping_cost, total, payment_provider, payment_status,
            order_status, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
        `)
        .run(
          orderNumber,
          customer.id,
          data.customer_name.trim(),
          emailLower,
          data.customer_phone.trim(),
          data.customer_document.trim(),
          data.delivery_method,
          JSON.stringify(data.address ?? {}),
          JSON.stringify(orderItems),
          subtotal,
          shippingCost,
          total,
          paymentStatus.provider,
          paymentStatus.configured
            ? "awaiting_gateway_checkout"
            : "awaiting_configuration",
          data.notes?.trim() ?? ""
        );

      db.exec("COMMIT");
      revalidatePath("/");

      return NextResponse.json(
        {
          order: {
            id: Number(insertRes.lastInsertRowid),
            order_number: orderNumber,
            subtotal,
            shipping_cost: shippingCost,
            total,
            payment_status: paymentStatus.configured
              ? "awaiting_gateway_checkout"
              : "awaiting_configuration",
            payment_provider: paymentStatus.provider,
            payment_message: paymentStatus.message,
          },
        },
        { status: 201 }
      );
    } catch (txErr) {
      db.exec("ROLLBACK");
      const message =
        txErr instanceof Error ? txErr.message : "Erro ao processar pedido.";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  } catch (error) {
    console.error("Orders POST error:", error);
    return NextResponse.json({ error: "Erro ao registrar pedido." }, { status: 500 });
  }
}
