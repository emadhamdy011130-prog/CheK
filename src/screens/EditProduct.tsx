import { useMemo, useState } from 'react';
import { Save, Trash2, Info, Barcode, Tag, Coins, Ruler, Shapes, Smile, PlusCircle } from 'lucide-react';
import { useStore } from '../store';
import { CATEGORIES } from '../data/categories';
import type { PriceUnit, Product } from '../types';

const EMOJIS = ['🛒', '🥛', '🧀', '🥚', '🍅', '🥔', '🍎', '🍌', '🍗', '🥩', '🐟', '🍞', '🍚', '🍝', '🫒', '🧴', '🧼', '☕', '🍵', '🧃', '🥤', '💧', '🍫', '🍪', '🥫', '🧂', '🍯', '🧊', '🍼', '🧻', '📦'];

const UNITS: { key: PriceUnit; label: string }[] = [
  { key: 'piece', label: 'بالقطعة' },
  { key: 'kg', label: 'بالكيلو' },
  { key: 'l', label: 'باللتر' },
];

export function EditProduct({ id, barcode, name }: { id?: string; barcode?: string; name?: string }) {
  const { products, saveProduct, deleteProduct, replaceRoute, toast } = useStore();
  const existing = useMemo(() => products.find((p) => p.id === id), [products, id]);

  const [pname, setPname] = useState(existing?.name || name || '');
  const [brand, setBrand] = useState(existing?.brand || '');
  const [size, setSize] = useState(existing?.size || '');
  const [price, setPrice] = useState(existing?.price != null ? String(existing.price) : '');
  const [unit, setUnit] = useState<PriceUnit>(existing?.priceUnit || (name?.includes('كجم') ? 'kg' : 'piece'));
  const [cat, setCat] = useState(existing?.category || 'groceries');
  const [emoji, setEmoji] = useState(existing?.emoji || '🛒');
  const [code, setCode] = useState(existing?.barcode || barcode || '');

  const isNew = !existing;

  const onSave = () => {
    const nm = pname.trim();
    if (!nm) {
      toast('اكتب اسم المنتج الأول', 'err');
      return;
    }
    const cleanCode = code.replace(/\D/g, '');
    if (cleanCode) {
      const dup = products.find((p) => p.barcode === cleanCode && p.id !== existing?.id);
      if (dup) {
        toast(`الباركود ده مسجل لمنتج: ${dup.name}`, 'err');
        return;
      }
    }
    const priceNum = price.trim() === '' ? null : parseFloat(price);
    if (priceNum !== null && (!isFinite(priceNum) || priceNum < 0)) {
      toast('اكتب سعر صحيح', 'err');
      return;
    }
    const base: Product = existing
      ? { ...existing }
      : {
          id: `user-${cleanCode || Date.now()}`,
          barcode: cleanCode,
          name: nm,
          category: cat,
          price: null,
          priceUnit: unit,
          emoji,
          source: 'user',
        };
    const next: Product = {
      ...base,
      name: nm,
      brand: brand.trim() || undefined,
      size: size.trim() || undefined,
      price: priceNum !== null ? Math.round(priceNum * 100) / 100 : null,
      priceUnit: unit,
      category: cat,
      emoji,
      barcode: cleanCode,
    };
    saveProduct(next);
    toast(isNew ? 'تمت إضافة المنتج' : 'تم حفظ التعديلات');
    replaceRoute({ name: 'product', id: next.id });
  };

  const onDelete = () => {
    if (!existing) return;
    deleteProduct(existing.id);
    toast('تم حذف المنتج');
    replaceRoute({ name: 'home' });
  };

  return (
    <div className="page">
      <div className="plain-head">
        <div className="topbar">
          <button
            className="icon-btn"
            onClick={() => replaceRoute(existing ? { name: 'product', id: existing.id } : { name: 'home' })}
            aria-label="رجوع"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          <div className="topbar-title">
            <h1>{isNew ? 'إضافة منتج جديد' : 'تعديل المنتج'}</h1>
            <p>{isNew ? 'أضف المنتج وسعّره' : 'حدّث الاسم أو السعر'}</p>
          </div>
        </div>
      </div>

      <div className="form">
        {isNew && barcode ? (
          <div className="form-hint">
            <b>باركود غير مسجل:</b> {barcode} — اكتب اسم المنتج وسعّره وهيتحفظ على جهازك.
          </div>
        ) : null}

        <label className="field">
          <span className="field-label">
            <Tag size={15} /> اسم المنتج *
          </span>
          <input
            value={pname}
            onChange={(e) => setPname(e.target.value)}
            placeholder="مثال: حليب جهينة كامل الدسم"
            autoFocus={isNew}
          />
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field-label">
              <Shapes size={15} /> الماركة
            </span>
            <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="اختياري" />
          </label>
          <label className="field">
            <span className="field-label">
              <Ruler size={15} /> الحجم / الوزن
            </span>
            <input value={size} onChange={(e) => setSize(e.target.value)} placeholder="مثال: 1 لتر" />
          </label>
        </div>

        <div className="field-row price-fields">
          <label className="field" style={{ flex: 1.2 }}>
            <span className="field-label">
              <Coins size={15} /> السعر (ج.م)
            </span>
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ''))}
              inputMode="decimal"
              placeholder="مثال: 38"
            />
          </label>
          <div className="field">
            <span className="field-label">وحدة البيع</span>
            <div className="seg sm">
              {UNITS.map((u) => (
                <button key={u.key} className={unit === u.key ? 'on' : ''} onClick={() => setUnit(u.key)}>
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="field">
          <span className="field-label">
            <Shapes size={15} /> القسم
          </span>
          <div className="chips-wrap">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={`soft-chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
                {c.emoji} {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field-label">
            <Barcode size={15} /> الباركود (اختياري)
          </span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="امسحه أو اكتبه"
            inputMode="numeric"
            className="ltr-input"
          />
        </div>

        <div className="field">
          <span className="field-label">
            <Smile size={15} /> شكل المنتج
          </span>
          <div className="emoji-picker">
            {EMOJIS.map((e) => (
              <button key={e} className={`emoji-opt ${emoji === e ? 'on' : ''}`} onClick={() => setEmoji(e)}>
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="form-hint">
          السعر <b>استرشادي</b> وهيتحفظ على جهازك أنت فقط. لو خليته فاضي، هيتضاف المنتج بدون سعر وتقدر تسعّره بعدين.
        </div>

        <div className="form-actions">
          <button className="btn btn-dark btn-block" onClick={onSave}>
            {isNew ? <PlusCircle size={19} /> : <Save size={19} />}
            <span>{isNew ? 'إضافة المنتج' : 'حفظ التعديلات'}</span>
          </button>
          {!isNew ? (
            <button className="btn btn-danger-soft btn-block" onClick={onDelete}>
              <Trash2 size={18} />
              <span>حذف المنتج</span>
            </button>
          ) : null}
        </div>

        <p className="disclaimer">
          <Info size={12} style={{ verticalAlign: 'middle', marginInlineEnd: 4 }} />
          بيانات إضافاتك محفوظة محليًا على جهازك.
        </p>
      </div>
    </div>
  );
}
