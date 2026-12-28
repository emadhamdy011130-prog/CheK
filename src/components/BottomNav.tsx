import { Home, LayoutGrid, ScanLine, ShoppingBasket, Settings2 } from 'lucide-react';
import { useStore } from '../store';

export function BottomNav() {
  const { route, navigate, cartCount, setOverlay } = useStore();

  const item = (name: 'home' | 'categories' | 'basket' | 'more', label: string, Icon: typeof Home) => {
    const active = route.name === name || (name === 'categories' && route.name === 'category');
    return (
      <button
        key={name}
        className={`nav-item ${active ? 'active' : ''}`}
        onClick={() => navigate({ name } as never)}
      >
        <span className="nav-icon">
          <Icon size={21} strokeWidth={active ? 2.5 : 2} />
          {name === 'basket' && cartCount > 0 ? <i className="nav-badge">{cartCount}</i> : null}
        </span>
        <span>{label}</span>
      </button>
    );
  };

  return (
    <nav className="bottom-nav">
      {item('home', 'الرئيسية', Home)}
      {item('categories', 'الأقسام', LayoutGrid)}
      <button className="nav-scan" onClick={() => setOverlay('scan')} aria-label="مسح باركود">
        <ScanLine size={26} strokeWidth={2.3} />
      </button>
      {item('basket', 'السلة', ShoppingBasket)}
      {item('more', 'المزيد', Settings2)}
    </nav>
  );
}
