import { Heart, PlusCircle, Scale, RotateCcw, Info, Database, ShieldCheck, ChevronLeft, Sparkles } from 'lucide-react';
import { useStore } from '../store';
import { CATEGORIES } from '../data/categories';

export function More() {
  const { products, pricedCount, favorites, navigate, resetAll, toast } = useStore();
  const curated = products.filter((p) => p.source === 'curated').length;
  const user = products.filter((p) => p.source === 'user').length;
  const off = products.filter((p) => p.source === 'off').length;

  return (
    <div className="page">
      <div className="green-head">
        <span className="green-head-glow" />
        <h1>المزيد</h1>
        <p>إعدادات ومعلومات عن التطبيق</p>
      </div>

      <div className="more-body">
        <div className="stats-card">
          <div>
            <b>{products.length.toLocaleString('en-US')}</b>
            <span>إجمالي المنتجات</span>
          </div>
          <div>
            <b>{pricedCount.toLocaleString('en-US')}</b>
            <span>بسعر استرشادي</span>
          </div>
          <div>
            <b>{CATEGORIES.length}</b>
            <span>قسم</span>
          </div>
        </div>

        <div className="menu-card">
          <button className="menu-row" onClick={() => navigate({ name: 'favorites' })}>
            <span className="menu-ico" style={{ background: '#fdecf0', color: '#c2607a' }}>
              <Heart size={19} />
            </span>
            <span className="menu-text">
              <b>المفضلة</b>
              <small>{favorites.length} منتج محفوظ</small>
            </span>
            <ChevronLeft size={18} />
          </button>
          <button className="menu-row" onClick={() => navigate({ name: 'edit' })}>
            <span className="menu-ico" style={{ background: '#e5f5ee', color: '#0b6b4f' }}>
              <PlusCircle size={19} />
            </span>
            <span className="menu-text">
              <b>إضافة منتج جديد</b>
              <small>سعّر أي منتج مش موجود في القاعدة</small>
            </span>
            <ChevronLeft size={18} />
          </button>
          <button className="menu-row" onClick={() => navigate({ name: 'scale' })}>
            <span className="menu-ico" style={{ background: '#f7eaf5', color: '#9c4a8c' }}>
              <Scale size={19} />
            </span>
            <span className="menu-text">
              <b>حاسبة الميزان</b>
              <small>من المبلغ للوزن ومن الوزن للمبلغ</small>
            </span>
            <ChevronLeft size={18} />
          </button>
          <button
            className="menu-row"
            onClick={() => {
              resetAll();
              toast('تم مسح التعديلات والسلة والمفضلة');
            }}
          >
            <span className="menu-ico" style={{ background: '#fdf3df', color: '#b9770f' }}>
              <RotateCcw size={19} />
            </span>
            <span className="menu-text">
              <b>إعادة تعيين البيانات</b>
              <small>مسح التعديلات والمنتجات المضافة والسلة</small>
            </span>
            <ChevronLeft size={18} />
          </button>
        </div>

        <div className="info-card">
          <h3>
            <Info size={18} />
            كيف يعمل التطبيق؟
          </h3>
          <p>
            CheK دليل أسعار للسوبر ماركت المصري: امسح باركود المنتج بالكاميرا، أو ابحث بالصوت أو بصورة المنتج أو بالكتابة.
            الأسعار استرشادية وقابلة للتعديل، وكل تعديل بتحفظه بتفضل محفوظة على جهازك.
          </p>
          <ul>
            <li>الأسعار المدخلة استرشادية ومش أسعار رسمية من المحلات.</li>
            <li>البحث بالصورة يقرأ الباركود من الصورة أولًا، وبعدها يقرأ اسم المنتج من الغلاف.</li>
            <li>البحث بالصوت والصورة والباركود يحتاج إذن الكاميرا أو الميكروفون.</li>
          </ul>
        </div>

        <div className="info-card">
          <h3>
            <Database size={18} />
            قاعدة البيانات
          </h3>
          <div className="db-split">
            <div>
              <b>{curated}</b>
              <span>أساسية بسعر</span>
            </div>
            <div>
              <b>{off}</b>
              <span>من Open Food Facts</span>
            </div>
            <div>
              <b>{user}</b>
              <span>أضفتها بنفسك</span>
            </div>
          </div>
          <div className="about-row">
            <span>
              <ShieldCheck size={14} />
              بياناتك محفوظة على جهازك فقط
            </span>
            <span>
              <Sparkles size={14} /> الإصدار 1.0.0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
