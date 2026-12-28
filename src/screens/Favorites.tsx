import { Heart } from 'lucide-react';
import { useStore } from '../store';
import { PageHeader } from '../components/Toasts';
import { ProductRow } from '../components/ProductRow';

export function Favorites() {
  const { favorites, products, navigate } = useStore();
  const list = favorites.map((id) => products.find((p) => p.id === id)).filter(Boolean) as typeof products;

  return (
    <div className="page">
      <div className="plain-head">
        <PageHeader title="المفضلة" subtitle={`${list.length} منتج محفوظ`} />
      </div>

      {list.length > 0 ? (
        <div className="list pad">
          {list.map((p) => (
            <ProductRow key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <div className="empty-icon">
            <Heart size={36} />
          </div>
          <h3>مفيش منتجات في المفضلة</h3>
          <p>اضغط على القلب في أي منتج عشان تحفظه هنا وترجع له بسرعة.</p>
          <div className="empty-actions">
            <button className="btn btn-green" onClick={() => navigate({ name: 'home' })}>
              اتصفح المنتجات
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
