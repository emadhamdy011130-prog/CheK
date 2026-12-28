import {
  Search,
  Mic,
  ScanBarcode,
  Image as ImageIcon,
  Scale,
  ChevronLeft,
  Heart,
  ShoppingBasket,
  Sparkles,
  PlusCircle,
} from 'lucide-react';
import { useStore } from '../store';
import { CATEGORIES } from '../data/categories';
import { ProductTile } from '../components/ProductTile';
import { formatEGP, isWeightProduct } from '../lib/format';

export function Home() {
  const { navigate, setOverlay, products, categoryCounts, cartCount, favorites, pricedCount } = useStore();

  const deals = products
    .filter((p) => p.price !== null && p.source === 'curated' && !isWeightProduct(p))
    .slice(6, 16);

  const weights = products
    .filter((p) => p.price !== null && p.priceUnit === 'kg' && (p.category === 'produce' || p.category === 'meat'))
    .slice(16, 28);

  return (
    <div className="page">
      <div className="home-head">
        <span className="home-glow" />
        <span className="home-glow g2" />
        <div className="home-head-row">
          <div className="home-brand">
            <img src="brand/logo.jpg" alt="CheK" />
            <div>
              <small>أهلًا بيك في</small>
              <b>CheK</b>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="head-icon" onClick={() => navigate({ name: 'basket' })} aria-label="السلة">
              <ShoppingBasket size={20} />
              {cartCount > 0 ? <i className="nav-badge">{cartCount}</i> : null}
            </button>
            <button className="head-icon" onClick={() => navigate({ name: 'favorites' })} aria-label="المفضلة">
              <Heart size={20} />
              {favorites.length > 0 ? <i className="nav-badge">{favorites.length}</i> : null}
            </button>
          </div>
        </div>

        <div className="home-tagline">
          <h2>اعرف السعر قبل ما تشتري</h2>
          <p>منتجات وأسعار السوبر ماركت المصري</p>
        </div>

        <button className="search-pill" onClick={() => navigate({ name: 'search' })}>
          <Search size={19} />
          <span>دوّر على منتج بالاسم أو الباركود...</span>
          <i
            className="pill-mic"
            role="button"
            aria-label="بحث بالصوت"
            onClick={(e) => {
              e.stopPropagation();
              setOverlay('voice');
            }}
          >
            <Mic size={18} />
          </i>
        </button>
      </div>

      <div className="home-body">
        <div className="qa-grid">
          <button className="qa" onClick={() => setOverlay('scan')}>
            <span className="qa-icon" style={{ background: '#e5f5ee', color: '#0b6b4f' }}>
              <ScanBarcode size={22} />
            </span>
            مسح باركود
          </button>
          <button className="qa" onClick={() => setOverlay('voice')}>
            <span className="qa-icon" style={{ background: '#fdf3df', color: '#b9770f' }}>
              <Mic size={22} />
            </span>
            بحث بالصوت
          </button>
          <button className="qa" onClick={() => setOverlay('image')}>
            <span className="qa-icon" style={{ background: '#e8f1fc', color: '#2e7dd1' }}>
              <ImageIcon size={22} />
            </span>
            بحث بصورة
          </button>
          <button className="qa" onClick={() => navigate({ name: 'scale' })}>
            <span className="qa-icon" style={{ background: '#f7eaf5', color: '#9c4a8c' }}>
              <Scale size={22} />
            </span>
            حاسبة الميزان
          </button>
        </div>

        <div className="section">
          <div className="section-head">
            <h3>تسوّق حسب القسم</h3>
            <button className="see-all" onClick={() => navigate({ name: 'categories' })}>
              كل الأقسام
              <ChevronLeft size={15} />
            </button>
          </div>
          <div className="cat-scroll">
            {CATEGORIES.filter((c) => (categoryCounts[c.id] || 0) > 0)
              .slice(0, 10)
              .map((c) => (
                <button key={c.id} className="cat-chip" onClick={() => navigate({ name: 'category', id: c.id })}>
                  <span className="cat-chip-icon" style={{ background: c.tint }}>
                    {c.emoji}
                  </span>
                  {c.name}
                  <small>{categoryCounts[c.id] || 0} صنف</small>
                </button>
              ))}
          </div>
        </div>

        <div className="section">
          <div className="section-head">
            <h3>أصناف بأسعار</h3>
            <span className="section-note">أسعار استرشادية</span>
          </div>
          <div className="tile-scroll">
            {deals.map((p) => (
              <ProductTile key={p.id} product={p} />
            ))}
          </div>
        </div>

        <div className="section">
          <div className="section-head">
            <h3>بالكيلو — احسبها بالميزان</h3>
            <button className="see-all" onClick={() => navigate({ name: 'scale' })}>
              الميزان
              <ChevronLeft size={15} />
            </button>
          </div>
          <div className="tile-scroll">
            {weights.map((p) => (
              <button
                key={p.id}
                className="weight-card"
                style={{ background: `linear-gradient(150deg, ${'#ffffff'}, ${'#eaf5f0'})`, border: '1px solid #e5ede9' }}
                onClick={() => navigate({ name: 'scale', productId: p.id })}
              >
                <span className="weight-emoji">{p.emoji}</span>
                <b>{p.name}</b>
                <span className="weight-price">{formatEGP(p.price)} / كجم</span>
                <span className="weight-go">
                  <Scale size={12} />
                  احسب المبلغ
                </span>
              </button>
            ))}
          </div>
        </div>

        <button className="scale-banner" style={{ width: '100%', textAlign: 'right', marginTop: 20 }} onClick={() => navigate({ name: 'scale' })}>
          <div className="sb-text">
            <span className="sb-badge">
              <Sparkles size={12} />
              جديد
            </span>
            <h3>عندك 50 جنيه جبنة؟ اعرف كام كيلو</h3>
            <p>حاسبة الميزان: من المبلغ للوزن أو من الوزن للمبلغ</p>
            <span className="sb-cta">
              جرّب الحاسبة
              <ChevronLeft size={15} />
            </span>
          </div>
          <div className="sb-art">
            <span className="sb-emoji e1">⚖️</span>
            <span className="sb-emoji e2">🧀</span>
            <span className="sb-emoji e3">🍅</span>
          </div>
        </button>

        <div className="home-stats">
          <div>
            <b>{products.length.toLocaleString('en-US')}</b>
            <span>منتج في القاعدة</span>
          </div>
          <div>
            <b>{pricedCount.toLocaleString('en-US')}</b>
            <span>منتج بسعر</span>
          </div>
          <div>
            <b>{CATEGORIES.length}</b>
            <span>قسم</span>
          </div>
        </div>

        <button className="add-more" style={{ width: '100%', marginTop: 14 }} onClick={() => navigate({ name: 'edit' })}>
          <PlusCircle size={18} />
          <span>مش لاقي منتج؟ أضفه بنفسك</span>
        </button>

        <p className="disclaimer">
          الأسعار استرشادية وقابلة للتعديل، وقد تختلف عن أسعار السوق. اضغط على أي منتج لتعديل سعره.
        </p>
      </div>
    </div>
  );
}
