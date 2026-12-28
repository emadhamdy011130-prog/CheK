import { useEffect, useMemo, useRef, useState } from 'react';
import { Search as SearchIcon, X, Mic, ScanBarcode, Image as ImageIcon, PlusCircle, Clock, Flame } from 'lucide-react';
import { useStore } from '../store';
import { ProductRow } from '../components/ProductRow';
import { CATEGORIES, getCategory } from '../data/categories';

const POPULAR = ['حليب', 'جبنة', 'زيت', 'أرز', 'سكر', 'شاي', 'مكرونة', 'مياه'];

export function Search({ initialQuery }: { initialQuery: string }) {
  const { search, navigate, setOverlay, recents, addRecent, back } = useStore();
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQ(initialQuery);
    if (initialQuery.trim()) {
      addRecent(initialQuery);
      setCat(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const results = useMemo(() => search(q, cat ?? undefined, 80), [search, q, cat]);
  const hasQuery = q.trim().length > 0;

  // Categories that have at least one match for the current query
  const matchCats = useMemo(() => {
    if (!hasQuery) return [];
    const all = search(q, undefined, 400);
    const ids = new Set(all.map((p) => p.category));
    return CATEGORIES.filter((c) => ids.has(c.id));
  }, [search, q, hasQuery]);

  const submit = (term: string) => {
    setQ(term);
    setCat(null);
    addRecent(term);
  };

  return (
    <div className="page">
      <div className="search-top">
        <button className="icon-btn" onClick={() => back()} aria-label="رجوع">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
        <div className="search-input-wrap">
          <SearchIcon size={19} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && q.trim()) addRecent(q);
            }}
            placeholder="ابحث باسم المنتج أو الباركود"
            enterKeyHint="search"
            autoFocus
          />
          {q ? (
            <button className="clear-btn" onClick={() => setQ('')} aria-label="مسح">
              <X size={15} />
            </button>
          ) : null}
        </div>
        <button className="round-btn" style={{ background: '#0b6b4f', color: '#fff' }} onClick={() => setOverlay('voice')} aria-label="بحث بالصوت">
          <Mic size={19} />
        </button>
      </div>

      {!hasQuery ? (
        <div className="search-idle">
          <div className="search-methods">
            <button onClick={() => setOverlay('scan')}>
              <span style={{ background: '#e5f5ee', color: '#0b6b4f' }}>
                <ScanBarcode size={21} />
              </span>
              امسح باركود
            </button>
            <button onClick={() => setOverlay('voice')}>
              <span style={{ background: '#fdf3df', color: '#b9770f' }}>
                <Mic size={21} />
              </span>
              اتكلم
            </button>
            <button onClick={() => setOverlay('image')}>
              <span style={{ background: '#e8f1fc', color: '#2e7dd1' }}>
                <ImageIcon size={21} />
              </span>
              صوّر المنتج
            </button>
          </div>

          {recents.length > 0 ? (
            <div className="block">
              <div className="block-head">
                <h4>
                  <Clock size={15} /> آخر عمليات البحث
                </h4>
              </div>
              <div className="chips-wrap">
                {recents.map((r) => (
                  <button key={r} className="soft-chip" onClick={() => submit(r)}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="block">
            <div className="block-head">
              <h4>
                <Flame size={15} /> الأكثر بحثًا
              </h4>
            </div>
            <div className="chips-wrap">
              {POPULAR.map((r) => (
                <button key={r} className="soft-chip" onClick={() => submit(r)}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {matchCats.length > 1 ? (
            <div className="chip-row">
              <button className={`filter-chip ${cat === null ? 'on' : ''}`} onClick={() => setCat(null)}>
                الكل
              </button>
              {matchCats.map((c) => (
                <button
                  key={c.id}
                  className={`filter-chip ${cat === c.id ? 'on' : ''}`}
                  onClick={() => setCat(cat === c.id ? null : c.id)}
                >
                  {c.emoji} {c.name}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ height: 8 }} />
          )}

          {results.length > 0 ? (
            <div className="results">
              <div className="results-head">
                <span>
                  نتائج البحث عن «{q.trim()}»
                </span>
                <small>{results.length} منتج</small>
              </div>
              <div className="list pad" style={{ paddingTop: 0 }}>
                {results.map((p) => (
                  <ProductRow key={p.id} product={p} showCategory={cat === null} />
                ))}
              </div>
            </div>
          ) : (
            <div className="empty">
              <div className="empty-icon">🔍</div>
              <h3>مش لاقيين «{q.trim()}»</h3>
              <p>جرّب كلمة أبسط أو جزء من الاسم، أو امسح الباركود. ولو المنتج مش موجود في القاعدة أضفه وسعّره بنفسك.</p>
              <div className="empty-actions">
                <button className="btn btn-green" onClick={() => navigate({ name: 'edit', productName: q.trim() })}>
                  <PlusCircle size={18} />
                  <span>أضف «{q.trim()}» كمنتج جديد</span>
                </button>
                <button className="btn btn-soft" onClick={() => setOverlay('scan')}>
                  <ScanBarcode size={18} />
                  <span>امسح الباركود</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
