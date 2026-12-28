import { useEffect, useRef } from 'react';
import { StoreProvider, useStore } from './store';
import { Onboarding } from './screens/Onboarding';
import { Home } from './screens/Home';
import { Search } from './screens/Search';
import { Categories } from './screens/Categories';
import { CategoryView } from './screens/CategoryView';
import { ProductView } from './screens/ProductView';
import { ScaleView } from './screens/Scale';
import { Basket } from './screens/Basket';
import { More } from './screens/More';
import { Favorites } from './screens/Favorites';
import { EditProduct } from './screens/EditProduct';
import { BottomNav } from './components/BottomNav';
import { Toasts } from './components/Toasts';
import { ScanOverlay } from './components/ScanOverlay';
import { VoiceOverlay } from './components/VoiceOverlay';
import { ImageOverlay } from './components/ImageOverlay';

const TAB_ROUTES = new Set(['home', 'categories', 'basket', 'more']);

function Splash() {
  return (
    <div className="splash">
      <img src="brand/logo.jpg" alt="CheK" />
      <b>CheK</b>
      <span>جاري تجهيز قاعدة البيانات...</span>
      <i className="splash-bar" />
    </div>
  );
}

function Shell() {
  const s = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const r = s.route;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [r]);

  if (!s.ready) return <Splash />;

  if (!s.onboarded) {
    return (
      <div className="app">
        <Onboarding />
        <Toasts />
      </div>
    );
  }

  const isTab = TAB_ROUTES.has(r.name);

  let screen: React.ReactNode = null;
  switch (r.name) {
    case 'home':
      screen = <Home />;
      break;
    case 'search':
      screen = <Search initialQuery={r.query || ''} />;
      break;
    case 'categories':
      screen = <Categories />;
      break;
    case 'category':
      screen = <CategoryView id={r.id} />;
      break;
    case 'product':
      screen = <ProductView id={r.id} />;
      break;
    case 'scale':
      screen = <ScaleView productId={r.productId} />;
      break;
    case 'basket':
      screen = <Basket />;
      break;
    case 'more':
      screen = <More />;
      break;
    case 'favorites':
      screen = <Favorites />;
      break;
    case 'edit':
      screen = (
        <EditProduct
          key={`${r.id || 'new'}-${r.barcode || ''}`}
          id={r.id}
          barcode={r.barcode}
          name={r.productName}
        />
      );
      break;
  }

  return (
    <div className="app">
      <div className="scroll" ref={scrollRef} key={`${r.name}-${JSON.stringify(r)}`}>
        {screen}
      </div>
      {isTab ? <BottomNav /> : null}
      {s.overlay === 'scan' ? <ScanOverlay /> : null}
      {s.overlay === 'voice' ? <VoiceOverlay /> : null}
      {s.overlay === 'image' ? <ImageOverlay /> : null}
      <Toasts />
      {!isTab && <div className="nav-spacer" />}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
