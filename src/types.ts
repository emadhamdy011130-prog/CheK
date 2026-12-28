export type PriceUnit = 'piece' | 'kg' | 'l';

export type ProductSource = 'curated' | 'off' | 'user';

export interface Product {
  id: string;
  barcode: string;
  name: string;
  nameEn?: string;
  brand?: string;
  category: string;
  /** Indicative price in EGP. null means not set yet. */
  price: number | null;
  priceUnit: PriceUnit;
  size?: string;
  emoji: string;
  keywords?: string;
  source: ProductSource;
  updatedAt?: number;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
  tint: string;
}

export interface CartItem {
  productId: string;
  /** For piece items: quantity. For weight items: weight in kg. */
  amount: number;
}

export interface CartLine extends CartItem {
  product: Product;
  total: number;
}

export type Route =
  | { name: 'home' }
  | { name: 'search'; query?: string }
  | { name: 'categories' }
  | { name: 'category'; id: string }
  | { name: 'product'; id: string }
  | { name: 'scale'; productId?: string }
  | { name: 'basket' }
  | { name: 'more' }
  | { name: 'edit'; id?: string; barcode?: string; productName?: string }
  | { name: 'favorites' };

export interface ToastMsg {
  id: number;
  text: string;
  kind?: 'ok' | 'err';
}
