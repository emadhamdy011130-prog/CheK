import { useMemo, useState } from 'react';
import {
  Heart,
  Pencil,
  Plus,
  Minus,
  Scale,
  Tag,
  Barcode,
  Package,
  Layers,
  Copy,
  ChevronLeft,
  ShoppingBasket,
  Check,
} from 'lucide-react';
import { useStore } from '../store';
import { getCategory } from '../data/categories';
import { EmojiTile } from '../components/EmojiTile';
import { formatEGP, formatNum, isWeightProduct, UNIT_LABEL, UNIT_SHORT } from '../lib/format';

export function ProductView({ id }: { id: string }) {
  const {
    products,
    navigate,
    back,
    favorites,
    toggleFavorite,
    addToCart,
    toast,
    cart,
    search,
  } = useStore();
  const product = products.find((p) => p.id === id);
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);

  const related = useMemo(() => {
    if (!product) return [];
    return search(product.brand || product.name, product.category, 12)
      .filter((p) => p.id !== product.id)
      .slice(0, 6);
  }, [product, search]);

  if (!product) {
    return (
      <div className="page">
        <div className="plain-head">
          <div className="topbar">
            <button className="icon-btn" onClick={() => back()} aria-label="رجوع">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
            <div className="topbar-title">
              <h1>المنتج</h1>
            </div>
          </div>
        </div>
        <div className="empty">
          <div className="empty-icon">📦</div>
          <h3>المنتج مش موجود</h3>
          <p>يمكن يكون اتحذف من القاعدة.</p>
          <div className="empty-actions">
            <button className="btn btn-green" onClick={() => navigate({ name: 'home' })}>
              الرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  const cat = getCategory(product.category);
  const weighted = isWeightProduct(product);
  const fav = favorites.includes(product.id);
  const inCart = cart.find((c) => c.productId === product.id);

  const copyBarcode = async () => {
    if (!product.barcode) return;
    try {
      await navigator.clipboard.writeText(product.barcode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast('تعذر نسخ الباركود', 'err');
    }
  };

  const addNow = () => {
    addToCart(product.id, weighted ? qty : qty);
    toast(`تمت إضافة ${product.name} للسلة`);
  };

  return (
    <div className="page">
      <div
        className="product-hero"
        style={{ background: `linear-gradient(170deg, ${cat.tint} 0%, #ffffff 100%)` }}
      >
        <div className="product-topbar">
          <button className="round-btn white" onClick={() => back()} aria-label="رجوع">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          <div className="product-top-actions">
            <button className="round-btn white" onClick={() => navigate({ name: 'edit', id: product.id })} aria-label="تعديل المنتج">
              <Pencil size={18} />
            </button>
            <button
              className={`round-btn white ${fav ? 'is-fav' : ''}`}
              onClick={() => toggleFavorite(product.id)}
              aria-label="المفضلة"
            >
              <Heart size={19} fill={fav ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        <div className="product-art">
          <EmojiTile product={product} size="xl" radius={44} />
        </div>
        <span className="product-cat-pill" style={{ background: cat.tint, color: cat.color }}>
          {cat.emoji} {cat.name}
        </span>
      </div>

      <div className="product-sheet">
        {product.brand ? <span className="product-brand">{product.brand}</span> : null}
        <h1 className="product-name">{product.name}</h1>
        {product.nameEn ? <p className="product-name-en ltr">{product.nameEn}</p> : null}

        <div className="product-price-row">
          <div className="product-price">
            {product.price !== null ? (
              <>
                <b>{formatEGP(product.price)}</b>
                <span>{weighted ? `/${UNIT_SHORT[product.priceUnit] === 'كجم' ? 'كجم' : 'لتر'}` : UNIT_LABEL[product.priceUnit]}</span>
              </>
            ) : (
              <b style={{ fontSize: 16, color: '#b9770f' }}>السعر غير متوفر</b>
            )}
          </div>
          {weighted ? <span className="price-per">⚖️ يُوزن بالكيلو</span> : null}
        </div>

        {!weighted && product.price === null ? (
          <button
            className="price-add-btn"
            style={{ marginTop: 10 }}
            onClick={() => navigate({ name: 'edit', id: product.id })}
          >
            <Pencil size={16} />
            <span>أضف سعر المنتج</span>
          </button>
        ) : null}

        {weighted ? (
          <button
            className="scale-inline"
            onClick={() => navigate({ name: 'scale', productId: product.id })}
          >
            <span className="scale-inline-icon">
              <Scale size={21} />
            </span>
            <span>
              <b>احسبها بالميزان</b>
              <small>من المبلغ للوزن أو من الوزن للمبلغ</small>
            </span>
            <ChevronLeft size={19} />
          </button>
        ) : null}

        <div className="detail-card">
          <div className="detail-row">
            <span className="detail-ico"><Tag size={17} /></span>
            <div>
              <small>القسم</small>
              <b>{cat.name}</b>
            </div>
          </div>
          {product.size ? (
            <div className="detail-row">
              <span className="detail-ico"><Package size={17} /></span>
              <div>
                <small>الحجم / الوزن</small>
                <b>{product.size}</b>
              </div>
            </div>
          ) : null}
          <div className="detail-row">
            <span className="detail-ico"><Layers size={17} /></span>
            <div>
              <small>وحدة البيع</small>
              <b>{UNIT_LABEL[product.priceUnit]}</b>
            </div>
          </div>
          {product.barcode ? (
            <div className="detail-row">
              <span className="detail-ico"><Barcode size={17} /></span>
              <div>
                <small>الباركود</small>
                <b className="ltr">{product.barcode}</b>
              </div>
              <button className="copy-btn" onClick={copyBarcode} aria-label="نسخ الباركود">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          ) : null}
        </div>

        <div className="buy-bar">
          <div className="stepper">
            <button
              onClick={() => setQty((v) => Math.max(weighted ? 0.25 : 1, Math.round((v - (weighted ? 0.25 : 1)) * 100) / 100))}
              aria-label="تقليل"
            >
              <Minus size={16} />
            </button>
            <b>
              {weighted ? `${formatNum(qty)} كجم` : formatNum(qty)}
            </b>
            <button onClick={() => setQty((v) => Math.round((v + (weighted ? 0.25 : 1)) * 100) / 100)} aria-label="زيادة">
              <Plus size={16} />
            </button>
          </div>
          <button className="btn btn-dark add-cart-btn" onClick={addNow}>
            <ShoppingBasket size={18} />
            <span>{inCart ? 'أضف المزيد' : 'أضف للسلة'}</span>
          </button>
        </div>

        <p className="price-note">
          السعر استرشادي وقابل للتعديل. لو السعر مختلف عندك، اضغط على زرار التعديل فوق وحدّثه — وهيتحفظ على جهازك.
          {product.price !== null && !weighted
            ? ` إجمالي الكمية المختارة: ${formatEGP(product.price * qty)}.`
            : ''}
        </p>
      </div>

      {related.length > 0 ? (
        <div className="related">
          <div className="section-head">
            <h3>منتجات مشابهة</h3>
          </div>
          <div className="list pad" style={{ paddingTop: 0 }}>
            {related.map((p) => (
              <button key={p.id} className="mini-rel" onClick={() => navigate({ name: 'product', id: p.id })}>
                <span className="mini-rel-emoji" style={{ background: getCategory(p.category).tint }}>
                  {p.emoji}
                </span>
                <span className="mini-rel-name">{p.name}</span>
                <b>{p.price !== null ? formatEGP(p.price) : '—'}</b>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
