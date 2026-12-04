export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
  product_count?: number;
  created_at: string;
}

export interface Product {
  id: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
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
  gallery: string[];
  specs: Record<string, string>;
  is_offer: boolean;
  is_featured: boolean;
  sales_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  product_id: number;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image_url: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: number;
  order_number: string;
  customer_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_document: string;
  delivery_method: "delivery" | "pickup";
  address: {
    cep?: string;
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
  };
  items: OrderItem[];
  subtotal: number;
  shipping_cost: number;
  total: number;
  payment_provider: string;
  payment_status: string;
  order_status: OrderStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface StoreSettings {
  store_name: string;
  tagline: string;
  whatsapp_number: string;
  phone: string;
  email: string;
  address: string;
  city_state: string;
  opening_hours: string;
  history_title: string;
  history_text: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  free_shipping_threshold: number;
  shipping_flat_rate: number;
}

export interface PaymentProviderStatus {
  configured: boolean;
  provider: "mercadopago" | "stripe" | "pagarme" | "none";
  label: string;
  message: string;
  missingEnvVars: string[];
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  sku: string;
  categoryName: string;
  price: number;
  compareAtPrice: number | null;
  installmentsMax: number;
  imageUrl: string;
  stock: number;
  quantity: number;
}
