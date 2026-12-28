import type { Product } from '../types';
import { getCategory } from '../data/categories';

export function EmojiTile({
  product,
  size = 'md',
  radius,
}: {
  product: Product;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  radius?: number;
}) {
  const cat = getCategory(product.category);
  return (
    <div
      className={`emoji-tile emoji-${size}`}
      style={{
        background: `linear-gradient(145deg, ${cat.tint}, #ffffff)`,
        borderRadius: radius ?? undefined,
      }}
      aria-hidden
    >
      <span className="emoji-tile-glyph">{product.emoji || cat.emoji}</span>
      <span className="emoji-tile-glow" style={{ background: cat.color }} />
    </div>
  );
}
