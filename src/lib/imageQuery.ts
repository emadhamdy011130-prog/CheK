import type { Product } from '../types';
import { normalize } from './format';
import { searchIndex, type IndexedProduct } from './search';

/**
 * Turn OCR text from a product photo into a useful search query.
 * Tries the whole text first, then shorter token windows, then single words.
 */
export function deriveQueryFromText(
  text: string,
  index: IndexedProduct[],
  limit = 60,
): { query: string; results: Product[] } | null {
  const clean = normalize(text);
  if (!clean) return null;
  const tokens = clean.split(' ').filter((t) => t.length >= 3).slice(0, 12);
  if (!tokens.length) return null;

  const candidates: string[] = [];
  candidates.push(tokens.slice(0, 4).join(' '));
  candidates.push(tokens.slice(0, 3).join(' '));
  candidates.push(tokens.slice(0, 2).join(' '));
  for (const t of tokens) candidates.push(t);

  const seen = new Set<string>();
  for (const c of candidates) {
    if (!c || seen.has(c)) continue;
    seen.add(c);
    const results = searchIndex(index, c, undefined, limit);
    if (results.length) return { query: c, results };
  }
  return null;
}
