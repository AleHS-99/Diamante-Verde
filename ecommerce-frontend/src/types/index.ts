// src/types/index.ts

// === Autenticación ===
export interface User {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  full_name: string;
  is_admin_negocio: boolean;
  date_joined: string;
  created_at: string;
}

export interface AuthResponse {
  user?: User;
  refresh: string;
  access: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  phone?: string;
  password: string;
  password2: string;
}

// === Categorías ===
export interface Category {
  id: string;
  nombre_es: string;
  nombre_en: string;
  desc_es: string;
  desc_en: string;
  img_portada: string | null;
  img_portada_url: string | null;
  activo: boolean;
  created_at: string;
}

// === Productos ===
export interface CategoryBasic {
  id: string;
  nombre_es: string;
  nombre_en: string;
}

export interface ProductListItem {
  id: string;
  nombre_es: string;
  nombre_en: string;
  precio_base: string;
  precio_actual: string;
  esta_en_oferta: boolean;
  img_portada: string | null;
  img_portada_url: string | null;
  categorias_nombres: CategoryBasic[];
  activo: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  imagen: string;
  imagen_url: string;
  orden: number;
}

export interface ProductDetail extends ProductListItem {
  descripcion_es: string;
  descripcion_en: string;
  precio_rebajado: string | null;
  oferta_inicio: string | null;
  oferta_fin: string | null;
  imagenes_extra: ProductImage[];
  categorias: Category[];
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// === Carrito ===
export interface CartItemMini {
  id: string;
  product_id: string;
  nombre_es: string;
  nombre_en: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  imagen_mini: string | null;
  url_producto: string;
}

export interface MiniCart {
  total_items: number;
  subtotal: string;
  moneda_siglas: string;
  moneda_simbolo: string;
  items: CartItemMini[];
}

export interface CartItemFull {
  id: string;
  product_id: string;
  product: string;
  product_name_es: string;
  product_name_en: string;
  product_img_portada_url: string | null;
  quantity: number;
  precio_unitario: string;
  subtotal: string;
}

export interface FullCart {
  id: string;
  items: CartItemFull[];
  total_items: number;
  subtotal: string;
  created_at: string;
  updated_at: string;
}

export interface CartResponse {
  success: boolean;
  message: string;
  cart: MiniCart;
}

// === Monedas ===
export interface Currency {
  id: string;
  nombre: string;
  siglas: string;
  simbolo: string;
  flag: string | null;
  flag_url: string | null;
  conversion: string;
  es_base: boolean;
  activo: boolean;
  created_at: string;
}

export interface CurrencyConversion {
  precio_original: number;
  moneda_origen: string;
  precio_convertido: number;
  moneda_destino: string;
  tasa_usada: number;
  simbolo_destino: string;
}

// === Pedidos ===
export interface OrderItem {
  id: string;
  product_name: string;
  product_name_en: string;
  product_price: string;
  quantity: number;
  subtotal: string;
  product_image_url: string | null;
}

export interface CurrencySnapshot {
  siglas: string;
  simbolo: string;
  nombre: string;
  conversion: number;
}

export interface Order {
  id: string;
  order_number: string;
  status: 'pending' | 'paid' | 'completed' | 'rejected';
  status_display: string;
  user: string | null;
  user_username: string;
  user_email: string;
  customer_name: string;
  customer_phone: string;
  address: string;
  notes: string;
  shipping_cost: string;
  subtotal: string;
  total: string;
  currency_snapshot: CurrencySnapshot;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface OrderListItem {
  id: string;
  order_number: string;
  status: string;
  status_display: string;
  customer_name: string;
  total: string;
  created_at: string;
  total_items: number;
}

export interface CreateOrderData {
  customer_name: string;
  customer_phone: string;
  address: string;
  notes?: string;
  shipping_cost?: number;
}