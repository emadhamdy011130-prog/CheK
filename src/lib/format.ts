import type { Product, PriceUnit } from '../types';

/** Normalize Arabic + Latin text for search matching. */
export function normalize(s: string): string {
  return (s || '')
    .toString()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // tashkeel + tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/گ/g, 'ك')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function normalizeBarcode(s: string): string {
  return (s || '').replace(/\D/g, '');
}

export function formatNum(n: number): string {
  if (!isFinite(n)) return '0';
  const rounded = Math.round(n * 100) / 100;
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export function formatEGP(n: number | null | undefined): string {
  if (n === null || n === undefined || !isFinite(n)) return 'بدون سعر';
  return `${formatNum(n)} ج.م`;
}

export const UNIT_LABEL: Record<PriceUnit, string> = {
  piece: 'للقطعة',
  kg: 'للكيلو',
  l: 'للتر',
};

export const UNIT_SHORT: Record<PriceUnit, string> = {
  piece: 'قطعة',
  kg: 'كجم',
  l: 'لتر',
};

export function isWeightProduct(p: Product): boolean {
  return p.priceUnit === 'kg' || p.priceUnit === 'l';
}

export function lineTotal(p: Product, amount: number): number {
  if (p.price === null) return 0;
  return p.price * amount;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function formatWeight(kg: number): string {
  const g = kg * 1000;
  if (kg >= 1) return `${formatNum(kg)} كجم`;
  return `${formatNum(g)} جم`;
}

export function timeLabel(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' });
}
