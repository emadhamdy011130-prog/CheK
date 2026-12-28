import { Plus, ChevronLeft } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../store';
import { EmojiTile } from './EmojiTile';
import { formatEGP, isWeightProduct, UNIT_LABEL } from '../lib/format';
import { getCategory } from '../data/categories';

export function ProductRow({ product, showCategory = true }: { product: Product; showCategory?: boolean }) {
  const { navigate, addToCart, toast } = useStore();
  const weighted = isWeightProduct(product);
  const cat = getCategory(product.category);

  const onAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product.id, weighted ? 1 : 1);
    toast(`تمت إضافة ${product.name} للسلة`);
  };

  return (
    <div className="row-card" role="button" tabIndex={0} onClick={() => navigate({ name: 'product', id: product.id })}>
      <EmojiTile product={product} size="md" />
      <div className="row-main">
        <div className="row-title">{product.name}</div>
        <div className="row-sub">
          {product.brand ? <span>{product.brand}</span> : null}
          {showCategory ? (
            <span className="row-cat" style={{ color: cat.color }}>
              {cat.name}
            </span>
          ) : null}
          {product.size ? <span>{product.size}</span> : null}
        </div>
        <div className="row-price">
          {product.price !== null ? (
            <>
              <b>{formatEGP(product.price)}</b>
              <span>{UNIT_LABEL[product.priceUnit]}</span>
            </>
          ) : (
            <span className="price-missing">السعر غير متوفر — أضفه</span>
          )}
        </div>
      </div>
      <div className="row-actions">
        <button className="add-btn" onClick={onAdd} aria-label={`أضف ${product.name} للسلة`}>
          <Plus size={20} strokeWidth={2.6} />
        </button>
        <ChevronLeft size={18} className="row-chevron" />
      </div>
    </div>
  );
}
