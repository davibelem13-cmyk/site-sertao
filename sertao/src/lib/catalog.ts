import { DEFAULT_STORE_SETTINGS, getDb } from "./db";
import type { Category, Order, Product, StoreSettings } from "./types";

interface RawProductRow {
  id: number;
  category_id: number;
  category_name: string;
  category_slug: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  short_description: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  installments_max: number;
  stock: number;
  image_url: string;
  gallery_json: string;
  specs_json: string;
  is_offer: number;
  is_featured: number;
  sales_count: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

function mapProduct(row: RawProductRow): Product {
  let gallery: string[] = [];
  let specs: Record<string, string> = {};
  try {
    gallery = JSON.parse(row.gallery_json || "[]");
  } catch {
    gallery = [row.image_url];
  }
  try {
    specs = JSON.parse(row.specs_json || "{}");
  } catch {
    specs = {};
  }
  return {
    id: row.id,
    category_id: row.category_id,
    category_name: row.category_name,
    category_slug: row.category_slug,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    brand: row.brand,
    short_description: row.short_description,
    description: row.description,
    price: Number(row.price),
    compare_at_price: row.compare_at_price !== null ? Number(row.compare_at_price) : null,
    installments_max: Number(row.installments_max),
    stock: Number(row.stock),
    image_url: row.image_url,
    gallery: gallery.length ? gallery : [row.image_url],
    specs,
    is_offer: Boolean(row.is_offer),
    is_featured: Boolean(row.is_featured),
    sales_count: Number(row.sales_count),
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function getCategories(): Category[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `)
    .all() as unknown as Category[];
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description),
    image_url: String(row.image_url),
    sort_order: Number(row.sort_order),
    product_count: Number(row.product_count ?? 0),
    created_at: String(row.created_at),
  }));
}

export interface ProductQueryOptions {
  search?: string;
  categorySlug?: string;
  categoryId?: number;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  onlyOffers?: boolean;
  onlyFeatured?: boolean;
  includeInactive?: boolean;
  sort?: "price_asc" | "price_desc" | "bestsellers" | "newest";
}

export function getProducts(options: ProductQueryOptions = {}): Product[] {
  const db = getDb();
  const where: string[] = [];
  const params: Array<string | number> = [];

  if (!options.includeInactive) {
    where.push("p.is_active = 1");
  }
  if (options.search?.trim()) {
    const term = `%${options.search.trim()}%`;
    where.push("(p.name LIKE ? OR p.short_description LIKE ? OR p.brand LIKE ? OR p.sku LIKE ?)");
    params.push(term, term, term, term);
  }
  if (options.categorySlug && options.categorySlug !== "todas") {
    where.push("c.slug = ?");
    params.push(options.categorySlug);
  }
  if (options.categoryId) {
    where.push("p.category_id = ?");
    params.push(options.categoryId);
  }
  if (options.brand && options.brand !== "todas") {
    where.push("p.brand = ?");
    params.push(options.brand);
  }
  if (typeof options.minPrice === "number" && !Number.isNaN(options.minPrice)) {
    where.push("p.price >= ?");
    params.push(options.minPrice);
  }
  if (typeof options.maxPrice === "number" && !Number.isNaN(options.maxPrice)) {
    where.push("p.price <= ?");
    params.push(options.maxPrice);
  }
  if (options.inStockOnly) {
    where.push("p.stock > 0");
  }
  if (options.onlyOffers) {
    where.push("p.is_offer = 1");
  }
  if (options.onlyFeatured) {
    where.push("p.is_featured = 1");
  }

  let orderBy = "p.sales_count DESC, p.id DESC";
  switch (options.sort) {
    case "price_asc":
      orderBy = "p.price ASC, p.id DESC";
      break;
    case "price_desc":
      orderBy = "p.price DESC, p.id DESC";
      break;
    case "newest":
      orderBy = "p.created_at DESC, p.id DESC";
      break;
    case "bestsellers":
    default:
      orderBy = "p.sales_count DESC, p.id DESC";
      break;
  }

  const sql = `
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    JOIN categories c ON c.id = p.category_id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY ${orderBy}
  `;

  const rows = db.prepare(sql).all(...params) as unknown as RawProductRow[];
  return rows.map(mapProduct);
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ?
      LIMIT 1
    `)
    .get(slug) as unknown as RawProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductById(id: number): Product | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
      LIMIT 1
    `)
    .get(id) as unknown as RawProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function getBrands(): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT DISTINCT brand FROM products WHERE is_active = 1 ORDER BY brand ASC")
    .all() as { brand: string }[];
  return rows.map((r) => r.brand);
}

export function getStoreSettings(): StoreSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM store_settings").all() as {
    key: string;
    value: string;
  }[];
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    store_name: map.get("store_name") ?? DEFAULT_STORE_SETTINGS.store_name,
    tagline: map.get("tagline") ?? DEFAULT_STORE_SETTINGS.tagline,
    whatsapp_number: map.get("whatsapp_number") ?? DEFAULT_STORE_SETTINGS.whatsapp_number,
    phone: map.get("phone") ?? DEFAULT_STORE_SETTINGS.phone,
    email: map.get("email") ?? DEFAULT_STORE_SETTINGS.email,
    address: map.get("address") ?? DEFAULT_STORE_SETTINGS.address,
    city_state: map.get("city_state") ?? DEFAULT_STORE_SETTINGS.city_state,
    opening_hours: map.get("opening_hours") ?? DEFAULT_STORE_SETTINGS.opening_hours,
    history_title: map.get("history_title") ?? DEFAULT_STORE_SETTINGS.history_title,
    history_text: map.get("history_text") ?? DEFAULT_STORE_SETTINGS.history_text,
    instagram_url: map.get("instagram_url") ?? DEFAULT_STORE_SETTINGS.instagram_url,
    facebook_url: map.get("facebook_url") ?? DEFAULT_STORE_SETTINGS.facebook_url,
    youtube_url: map.get("youtube_url") ?? DEFAULT_STORE_SETTINGS.youtube_url,
    free_shipping_threshold: Number(
      map.get("free_shipping_threshold") ?? DEFAULT_STORE_SETTINGS.free_shipping_threshold
    ),
    shipping_flat_rate: Number(
      map.get("shipping_flat_rate") ?? DEFAULT_STORE_SETTINGS.shipping_flat_rate
    ),
  };
}

export function getOrders(): Order[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC, id DESC")
    .all() as Array<{
    id: number;
    order_number: string;
    customer_id: number | null;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    customer_document: string;
    delivery_method: "delivery" | "pickup";
    address_json: string;
    items_json: string;
    subtotal: number;
    shipping_cost: number;
    total: number;
    payment_provider: string;
    payment_status: string;
    order_status: Order["order_status"];
    notes: string;
    created_at: string;
    updated_at: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    order_number: row.order_number,
    customer_id: row.customer_id,
    customer_name: row.customer_name,
    customer_email: row.customer_email,
    customer_phone: row.customer_phone,
    customer_document: row.customer_document,
    delivery_method: row.delivery_method,
    address: JSON.parse(row.address_json || "{}"),
    items: JSON.parse(row.items_json || "[]"),
    subtotal: Number(row.subtotal),
    shipping_cost: Number(row.shipping_cost),
    total: Number(row.total),
    payment_provider: row.payment_provider,
    payment_status: row.payment_status,
    order_status: row.order_status,
    notes: row.notes,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}
