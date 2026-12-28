import type { Product } from '../types';
import { getCategory } from '../data/categories';
import { normalize, normalizeBarcode } from './format';

export interface IndexedProduct {
  product: Product;
  hay: string;
  nameN: string;
  brandN: string;
  barcode: string;
}

export function buildIndex(products: Product[]): IndexedProduct[] {
  return products.map((product) => {
    const nameN = normalize(product.name);
    const brandN = normalize(product.brand || '');
    const catN = normalize(getCategory(product.category).name);
    const extra = normalize(product.keywords || '');
    const enN = normalize(product.nameEn || '');
    return {
      product,
      nameN,
      brandN,
      barcode: normalizeBarcode(product.barcode),
      hay: `${nameN} ${enN} ${brandN} ${catN} ${extra} ${product.barcode || ''}`.trim(),
    };
  });
}

export function findByBarcode(index: IndexedProduct[], code: string): Product | undefined {
  const c = normalizeBarcode(code);
  if (!c) return undefined;
  return index.find((i) => i.barcode && i.barcode === c)?.product;
}

export function searchIndex(
  index: IndexedProduct[],
  query: string,
  categoryId?: string,
  limit = 80,
): Product[] {
  const q = normalize(query);
  const qCode = normalizeBarcode(query);
  const tokens = q.split(' ').filter(Boolean);
  const scored: { p: Product; score: number }[] = [];

  for (const item of index) {
    if (categoryId && item.product.category !== categoryId) continue;
    if (!q && !qCode) {
      scored.push({ p: item.product, score: 0 });
      continue;
    }
    let score = 0;
    if (qCode && qCode.length >= 4 && item.barcode) {
      if (item.barcode === qCode) score = Math.max(score, 1000);
      else if (item.barcode.startsWith(qCode)) score = Math.max(score, 800);
    }
    if (q) {
      if (item.nameN === q) score = Math.max(score, 600);
      else if (item.nameN.startsWith(q)) score = Math.max(score, 400);
      else if (tokens.length && tokens.every((t) => item.nameN.includes(t))) {
        score = Math.max(score, 300);
      } else if (q.length >= 2 && item.nameN.includes(q)) {
        score = Math.max(score, 220);
      }
      if (tokens.length && tokens.every((t) => item.hay.includes(t))) {
        score = Math.max(score, 150);
      } else if (tokens.some((t) => t.length >= 2 && item.hay.includes(t))) {
        score = Math.max(score, 60);
      }
      if (item.brandN && item.brandN.includes(q)) score = Math.max(score, 120);
    }
    if (score > 0) scored.push({ p: item.product, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    // Prefer priced items, then curated items, then shorter names.
    const ap = a.p.price !== null ? 0 : 1;
    const bp = b.p.price !== null ? 0 : 1;
    if (ap !== bp) return ap - bp;
    const ac = a.p.source === 'curated' ? 0 : 1;
    const bc = b.p.source === 'curated' ? 0 : 1;
    if (ac !== bc) return ac - bc;
    return a.p.name.length - b.p.name.length;
  });

  return scored.slice(0, limit).map((s) => s.p);
}
