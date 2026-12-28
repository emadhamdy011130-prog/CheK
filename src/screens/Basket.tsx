import { Trash2, ShoppingBasket, Plus, Minus, Scale, Home as HomeIcon } from 'lucide-react';
import { useStore } from '../store';
import { getCategory } from '../data/categories';
import { formatEGP, formatNum, formatWeight, isWeightProduct, lineTotal, UNIT_LABEL } from '../lib/format';

export function Basket() {
  const { cartLines, setCartAmount, removeFromCart, clearCart, cartTotal, navigate, toast } = useStore();

  if (cartLines.length === 0) {
    return (
      <div className="page">
        <div className="green-head">
          <span className="green-head-glow" />
          <h1>السلة</h1>
          <p>مشترياتك محفوظة على جهازك</p>
        </div>
        <div className="empty">
          <div className="empty-icon">
            <ShoppingBasket size={38} />
          </div>
          <h3>السلة فاضية</h3>
          <p>ابحث عن منتج أو امسح باركود وابدأ تجمّع مشترياتك، وهنحسبلك الإجمالي.</p>
          <div className="empty-actions">
            <button className="btn btn-green" onClick={() => navigate({ name: 'home' })}>
              <HomeIcon size={18} />
              <span>تصفح المنتجات</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="green-head">
        <span className="green-head-glow" />
        <h1>السلة</h1>
        <p>{cartLines.length} صنف · الإجمالي {formatEGP(cartTotal)}</p>
      </div>

      <div className="list pad" style={{ marginTop: 12 }}>
        {cartLines.map((l) => {
          const p = l.product;
          const weighted = isWeightProduct(p);
          const step = weighted ? 0.25 : 1;
          const cat = getCategory(p.category);
          return (
            <div key={l.productId} className="cart-row">
              <span className="emoji-tile emoji-md" style={{ background: `linear-gradient(145deg, ${cat.tint}, #fff)` }} aria-hidden>
                <span className="emoji-tile-glyph" style={{ fontSize: 29 }}>
                  {p.emoji || cat.emoji}
                </span>
              </span>
              <div className="cart-main">
                <button className="cart-name" onClick={() => navigate({ name: 'product', id: p.id })}>
                  {p.name}
                </button>
                <small>
                  {p.price !== null
                    ? `${formatEGP(p.price)} ${UNIT_LABEL[p.priceUnit]}${p.size ? ` · ${p.size}` : ''}`
                    : 'السعر غير متوفر — أضفه من صفحة المنتج'}
                </small>
                <div className="cart-controls">
                  <div className="stepper sm">
                    <button
                      onClick={() => setCartAmount(p.id, Math.round((l.amount - step) * 100) / 100)}
                      aria-label="تقليل"
                    >
                      {weighted && l.amount <= 0.25 ? <Trash2 size={14} /> : <Minus size={14} />}
                    </button>
                    <b>
                      {weighted
                        ? l.amount >= 1
                          ? `${formatNum(l.amount)} كجم`
                          : `${formatNum(l.amount * 1000)} جم`
                        : formatNum(l.amount)}
                    </b>
                    <button
                      onClick={() => setCartAmount(p.id, Math.round((l.amount + step) * 100) / 100)}
                      aria-label="زيادة"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>
              <div className="cart-side">
                <b>{p.price !== null ? formatEGP(l.total) : '—'}</b>
                <button
                  className="trash-btn"
                  onClick={() => {
                    removeFromCart(p.id);
                    toast('تم حذف الصنف من السلة');
                  }}
                  aria-label="حذف"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="cart-summary">
        <div className="cs-row">
          <span>عدد الأصناف</span>
          <b>{cartLines.length}</b>
        </div>
        <div className="cs-row">
          <span>إجمالي الكمية</span>
          <b>
            {formatNum(cartLines.reduce((s, l) => s + (isWeightProduct(l.product) ? 0 : l.amount), 0))} قطعة
            {' · '}
            {formatWeight(cartLines.reduce((s, l) => s + (isWeightProduct(l.product) ? l.amount : 0), 0))}
          </b>
        </div>
        <div className="cs-row total">
          <span>الإجمالي</span>
          <b>{formatEGP(cartTotal)}</b>
        </div>
        <p>الحساب استرشادي حسب الأسعار المسجلة في التطبيق. راجع الأسعار الحقيقية عند الكاشير.</p>
        <div className="cs-actions">
          <button className="btn btn-soft" onClick={() => navigate({ name: 'scale' })}>
            <Scale size={17} />
            <span>حاسبة الميزان</span>
          </button>
          <button
            className="btn btn-danger-soft"
            onClick={() => {
              clearCart();
              toast('تم تفريغ السلة');
            }}
          >
            <Trash2 size={17} />
            <span>تفريغ السلة</span>
          </button>
        </div>
      </div>

      <p className="disclaimer">الأصناف اللي بدون سعر مش داخلة في الإجمالي. اضغط على الصنف لإضافة سعره.</p>
    </div>
  );
}
