import { useEffect, useMemo, useState } from 'react';
import { Delete, FlaskConical, ShoppingBasket, Users } from 'lucide-react';
import { useStore } from '../store';
import { getCategory } from '../data/categories';
import { formatNum, formatWeight, UNIT_LABEL } from '../lib/format';

type Mode = 'money' | 'weight';

export function ScaleView({ productId }: { productId?: string }) {
  const { products, navigate, back, addToCart, toast } = useStore();
  const kgProducts = useMemo(
    () => products.filter((p) => p.priceUnit === 'kg' && p.price !== null && p.source === 'curated').slice(0, 24),
    [products],
  );
  const initial = productId ? products.find((p) => p.id === productId) : undefined;
  const [pid, setPid] = useState<string>(initial?.id || kgProducts[0]?.id || '');
  const sel = products.find((p) => p.id === pid);
  const [priceStr, setPriceStr] = useState<string>(sel?.price != null ? String(sel.price) : '');
  const [mode, setMode] = useState<Mode>('money');
  const [input, setInput] = useState('');

  useEffect(() => {
    if (!pid) return;
    const p = products.find((x) => x.id === pid);
    if (p && p.price != null) setPriceStr(String(p.price));
  }, [pid, products]);

  const price = parseFloat(priceStr);
  const priceOk = isFinite(price) && price > 0;
  const val = parseFloat(input || '0');
  const valOk = isFinite(val) && val > 0;

  const weightKg = priceOk && valOk ? (mode === 'money' ? val / price : val) : 0;
  const money = priceOk && valOk ? (mode === 'money' ? val : val * price) : 0;

  const press = (k: string) => {
    if (k === 'del') {
      setInput((v) => v.slice(0, -1));
      return;
    }
    if (k === '.') {
      setInput((v) => (v.includes('.') ? v : v === '' ? '0.' : v + '.'));
      return;
    }
    setInput((v) => {
      if (v.replace('.', '').length >= 7) return v;
      if (v === '0') return k;
      return v + k;
    });
  };

  const quicks = mode === 'money' ? ['10', '20', '50', '100', '200'] : ['0.25', '0.5', '1', '1.5', '2', '5'];

  const addCalculated = () => {
    if (!sel || sel.price === null || !valOk) return;
    addToCart(sel.id, Math.round(weightKg * 1000) / 1000);
    toast(`تمت إضافة ${formatWeight(weightKg)} من ${sel.name} للسلة`);
  };

  const selCat = sel ? getCategory(sel.category) : null;

  return (
    <div className="page">
      <div className="scale-head">
        <div className="topbar">
          <button className="icon-btn light" onClick={() => back()} aria-label="رجوع">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          <div className="topbar-title">
            <h1>حاسبة الميزان</h1>
            <p>من المبلغ للوزن · من الوزن للمبلغ</p>
          </div>
          <span className="scale-head-icon">
            <FlaskConical size={20} />
          </span>
        </div>

        {sel && selCat ? (
          <div className="scale-product" style={{ background: 'rgba(255,255,255,0.12)' }}>
            <span className="scale-product-emoji" style={{ background: selCat.tint }}>
              {sel.emoji}
            </span>
            <div>
              <b>{sel.name}</b>
              <small>
                {sel.price !== null ? `${formatNum(sel.price)} ج.م / ${UNIT_LABEL[sel.priceUnit]}` : 'حدد السعر'}
                {sel.brand ? ` · ${sel.brand}` : ''}
              </small>
            </div>
            <button className="scale-change" onClick={() => navigate({ name: 'category', id: sel.category })}>
              غيّر المنتج
            </button>
          </div>
        ) : (
          <div className="scale-pick">
            <small>اختر منتج بالكيلو</small>
            <div className="scale-pick-row">
              {kgProducts.slice(0, 10).map((p) => (
                <button key={p.id} className="scale-pick-chip" onClick={() => setPid(p.id)}>
                  {p.emoji} {p.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="scale-price-input">
          <label>سعر الكيلو (ج.م)</label>
          <div>
            <input
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value.replace(/[^0-9.]/g, ''))}
              inputMode="decimal"
              placeholder="مثال: 40"
            />
            <span>ج.م / كجم</span>
          </div>
        </div>
      </div>

      <div className="scale-body">
        <div className="seg">
          <button className={mode === 'money' ? 'on' : ''} onClick={() => { setMode('money'); setInput(''); }}>
            من المبلغ للوزن
          </button>
          <button className={mode === 'weight' ? 'on' : ''} onClick={() => { setMode('weight'); setInput(''); }}>
            من الوزن للمبلغ
          </button>
        </div>

        <div className="keypad-display">
          <small>{mode === 'money' ? 'المبلغ المتاح' : 'الوزن المطلوب'}</small>
          <div className="kd-value">
            <b>{input || '0'}</b>
            <span>{mode === 'money' ? 'ج.م' : 'كجم'}</span>
          </div>
          <div className="quick-amounts">
            {quicks.map((q) => (
              <button key={q} onClick={() => setInput(q)}>
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((k) => (
            <button key={k} onClick={() => press(k)}>
              {k}
            </button>
          ))}
          <button onClick={() => press('del')} aria-label="مسح">
            <Delete size={22} />
          </button>
        </div>

        <div className="scale-result">
          <div className="sr-head">
            <span>{mode === 'money' ? 'تاخد وزن' : 'التكلفة'}</span>
            {input ? (
              <button onClick={() => setInput('')}>مسح</button>
            ) : null}
          </div>
          {priceOk && valOk ? (
            <>
              <div className="sr-main">{mode === 'money' ? formatWeight(weightKg) : `${formatNum(money)} ج.م`}</div>
              {mode === 'money' && weightKg >= 1 ? (
                <div className="sr-sub">يعني {formatNum(weightKg * 1000)} جرام</div>
              ) : null}
              {mode === 'weight' ? (
                <div className="sr-sub">{formatNum(val)} كجم × {formatNum(price)} ج.م</div>
              ) : null}
              <div className="sr-formula">
                {mode === 'money'
                  ? `${formatNum(val)} ج.م ÷ ${formatNum(price)} ج.م/كجم = ${formatNum(weightKg)} كجم`
                  : `${formatNum(val)} كجم × ${formatNum(price)} ج.م/كجم = ${formatNum(money)} ج.م`}
              </div>
            </>
          ) : (
            <div className="sr-main" style={{ fontSize: 19, lineHeight: 1.7 }}>
              {priceOk ? 'اكتب المبلغ أو الوزن من الكيبورد' : 'حدد سعر الكيلو الأول'}
            </div>
          )}
        </div>

        {sel && sel.price !== null ? (
          <button className="btn btn-dark btn-block" onClick={addCalculated} disabled={!valOk}>
            <ShoppingBasket size={19} />
            <span>{weightKg > 0 ? `أضف ${formatWeight(weightKg)} للسلة` : 'أضف للسلة'}</span>
          </button>
        ) : null}

        <p className="disclaimer">
          الحاسبة تفترض سعرًا ثابتًا للكيلو. الأسعار استرشادية — حدّث سعر الكيلو لو مختلف عندك.
        </p>
      </div>
    </div>
  );
}
