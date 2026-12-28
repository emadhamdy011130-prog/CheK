import { useMemo, useState } from 'react';
import { Search as SearchIcon, ArrowDownWideNarrow, PlusCircle, ChevronDown } from 'lucide-react';
import { useStore } from '../store';
import { getCategory } from '../data/categories';
import { ProductRow } from '../components/ProductRow';
import { normalize } from '../lib/format';

type SortKey = 'default' | 'cheap' | 'expensive' | 'name';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'default', label: 'الافتراضي' },
  { key: 'cheap', label: 'الأرخص أولًا' },
  { key: 'expensive', label: 'الأغلى أولًا' },
  { key: 'name', label: 'الاسم' },
];

export function CategoryView({ id }: { id: string }) {
  const { products, navigate, back } = useStore();
  const cat = getCategory(id);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SortKey>('default');
  const [limit, setLimit] = useState(40);

  const list = useMemo(() => {
    const qn = normalize(q);
    let arr = products.filter((p) => p.category === id);
    if (qn) {
      arr = arr.filter((p) => normalize(`${p.name} ${p.brand || ''} ${p.nameEn || ''} ${p.barcode}`).includes(qn));
    }
    const priced = arr.filter((p) => p.price !== null);
    const unpriced = arr.filter((p) => p.price === null);
    if (sort === 'cheap') priced.sort((a, b) => (a.price as number) - (b.price as number));
    if (sort === 'expensive') priced.sort((a, b) => (b.price as number) - (a.price as number));
    if (sort === 'name') priced.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    if (sort === 'name') unpriced.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    return sort === 'default' ? arr : [...priced, ...unpriced];
  }, [products, id, q, sort]);

  const shown = list.slice(0, limit);

  return (
    <div className="page">
      <div
        className="cat-head"
        style={{ background: `linear-gradient(160deg, ${cat.color}, ${cat.color}cc)` }}
      >
        <div className="topbar">
          <button className="icon-btn light" onClick={() => back()} aria-label="رجوع">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          <div className="topbar-title">
            <h1>
              {cat.emoji} {cat.name}
            </h1>
            <p>{list.length} منتج في القسم</p>
          </div>
        </div>
        <div className="cat-head-search">
          <SearchIcon size={18} />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(40);
            }}
            placeholder={`ابحث داخل ${cat.name}...`}
          />
        </div>
      </div>

      <div className="sort-row">
        {SORTS.map((s) => (
          <button
            key={s.key}
            className={`filter-chip ${sort === s.key ? 'on' : ''}`}
            onClick={() => {
              setSort(s.key);
              setLimit(40);
            }}
          >
            {s.key === 'default' ? <ArrowDownWideNarrow size={14} /> : null}
            {s.label}
          </button>
        ))}
      </div>

      {shown.length > 0 ? (
        <div className="list pad">
          {shown.map((p) => (
            <ProductRow key={p.id} product={p} showCategory={false} />
          ))}
          {list.length > limit ? (
            <button className="add-more" onClick={() => setLimit((l) => l + 60)}>
              <ChevronDown size={17} />
              <span>عرض المزيد ({list.length - limit} منتج)</span>
            </button>
          ) : null}
          <button
            className="add-more"
            onClick={() => navigate({ name: 'edit', productName: q.trim() || '' })}
          >
            <PlusCircle size={17} />
            <span>أضف منتج جديد في «{cat.name}»</span>
          </button>
        </div>
      ) : (
        <div className="empty">
          <div className="empty-icon">{cat.emoji}</div>
          <h3>لا يوجد نتائج</h3>
          <p>مفيش منتجات مطابقة لـ «{q.trim()}» في القسم ده. جرّب كلمة تانية أو أضف المنتج.</p>
          <div className="empty-actions">
            <button className="btn btn-green" onClick={() => navigate({ name: 'edit', productName: q.trim() })}>
              <PlusCircle size={18} />
              <span>أضف «{q.trim() || 'منتج'}» جديد</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
