import { ChevronLeft } from 'lucide-react';
import { useStore } from '../store';
import { CATEGORIES } from '../data/categories';

export function Categories() {
  const { navigate, categoryCounts, pricedByCategory, products } = useStore();

  return (
    <div className="page">
      <div className="green-head">
        <span className="green-head-glow" />
        <h1>الأقسام</h1>
        <p>{CATEGORIES.length} قسم · {products.length.toLocaleString('en-US')} منتج</p>
      </div>

      <div className="cats-grid">
        {CATEGORIES.map((c) => {
          const count = categoryCounts[c.id] || 0;
          const priced = pricedByCategory[c.id] || 0;
          return (
            <button key={c.id} className="cat-card" onClick={() => navigate({ name: 'category', id: c.id })}>
              <span className="cat-card-icon" style={{ background: c.tint }}>
                {c.emoji}
              </span>
              <span className="cat-card-text">
                <b>{c.name}</b>
                <small>
                  {count} صنف · {priced} بسعر
                </small>
              </span>
              <ChevronLeft size={17} style={{ color: '#b9c8c1', flexShrink: 0 }} />
              <span className="cat-card-bar" style={{ background: c.color }} />
            </button>
          );
        })}
      </div>

      <div className="cats-foot">
        <span>الأرقام تقديرية · اضغط على أي قسم لعرض منتجاته</span>
      </div>
    </div>
  );
}
