import { Plus, Heart } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../store';
import { EmojiTile } from './EmojiTile';
import { formatEGP, isWeightProduct, UNIT_LABEL } from '../lib/format';

export function ProductTile({ product, wide = false }: { product: Product; wide?: boolean }) {
  const { navigate, addToCart, toast, favorites, toggleFavorite } = useStore();
  const fav = favorites.includes(product.id);
  const weighted = isWeightProduct(product);

  return (
    <div
      className={`tile ${wide ? 'tile-wide' : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => navigate({ name: 'product', id: product.id })}
    >
      <div className="tile-art">
        <EmojiTile product={product} size="lg" />
        <button
          className={`heart-btn ${fav ? 'is-fav' : ''}`}
          aria-label="المفضلة"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
        >
          <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="tile-name">{product.name}</div>
      <div className="tile-foot">
        <div className="tile-price">
          {product.price !== null ? (
            <>
              <b>{formatEGP(product.price)}</b>
              <small>{weighted ? UNIT_LABEL[product.priceUnit] : product.size || 'للقطعة'}</small>
            </>
          ) : (
            <small className="price-missing">بدون سعر</small>
          )}
        </div>
        <button
          className="add-btn"
          aria-label={`أضف ${product.name} للسلة`}
          onClick={(e) => {
            e.stopPropagation();
            addToCart(product.id, 1);
            toast(`تمت إضافة ${product.name} للسلة`);
          }}
        >
          <Plus size={18} strokeWidth={2.6} />
        </button>
      </div>
    </div>
  );
}
