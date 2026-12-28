import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, CartLine, Product, Route, ToastMsg } from './types';
import { kvGet, kvSet } from './lib/db';
import { buildIndex, findByBarcode, searchIndex, type IndexedProduct } from './lib/search';
import { lineTotal } from './lib/format';

export type Overlay = null | 'scan' | 'voice' | 'image';

interface StoreValue {
  ready: boolean;
  products: Product[];
  index: IndexedProduct[];
  categoryCounts: Record<string, number>;
  pricedByCategory: Record<string, number>;
  pricedCount: number;
  cart: CartItem[];
  cartLines: CartLine[];
  cartCount: number;
  cartTotal: number;
  favorites: string[];
  recents: string[];
  onboarded: boolean;
  route: Route;
  overlay: Overlay;
  toasts: ToastMsg[];
  navigate: (route: Route) => void;
  replaceRoute: (route: Route) => void;
  back: () => void;
  setOverlay: (o: Overlay) => void;
  toast: (text: string, kind?: 'ok' | 'err') => void;
  addToCart: (productId: string, amount?: number) => void;
  setCartAmount: (productId: string, amount: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleFavorite: (id: string) => void;
  saveProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  resetAll: () => void;
  addRecent: (q: string) => void;
  setOnboarded: () => void;
  findBarcode: (code: string) => Product | undefined;
  search: (query: string, categoryId?: string, limit?: number) => Product[];
}

const StoreContext = createContext<StoreValue | null>(null);

interface HistState {
  route: Route;
  overlay: Overlay;
}

function seedUrl(): string {
  return new URL('data/seed.json', document.baseURI).href;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [seed, setSeed] = useState<Product[]>([]);
  const [overrides, setOverrides] = useState<Record<string, Product>>({});
  const [userProducts, setUserProducts] = useState<Product[]>([]);
  const [deleted, setDeleted] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [onboarded, setOnboarded] = useState(false);
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [overlay, setOverlayState] = useState<Overlay>(null);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const overlayRef = useRef<Overlay>(null);
  const routeRef = useRef<Route>({ name: 'home' });
  const toastId = useRef(0);

  // Initial load: seed file + local storage
  useEffect(() => {
    let alive = true;
    (async () => {
      const [seedRes, ov, up, del, ca, fav, rec, onb] = await Promise.all([
        fetch(seedUrl())
          .then((r) => r.json())
          .catch(() => [] as Product[]),
        kvGet<Record<string, Product>>('overrides'),
        kvGet<Product[]>('userProducts'),
        kvGet<string[]>('deleted'),
        kvGet<CartItem[]>('cart'),
        kvGet<string[]>('favorites'),
        kvGet<string[]>('recents'),
        kvGet<boolean>('onboarded'),
      ]);
      if (!alive) return;
      setSeed(Array.isArray(seedRes) ? seedRes : []);
      setOverrides(ov || {});
      setUserProducts(up || []);
      setDeleted(del || []);
      setCart(ca || []);
      setFavorites(fav || []);
      setRecents(rec || []);
      setOnboarded(Boolean(onb));
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Persist local state
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      kvSet('overrides', overrides);
      kvSet('userProducts', userProducts);
      kvSet('deleted', deleted);
      kvSet('cart', cart);
      kvSet('favorites', favorites);
      kvSet('recents', recents);
      kvSet('onboarded', onboarded);
    }, 150);
    return () => clearTimeout(t);
  }, [ready, overrides, userProducts, deleted, cart, favorites, recents, onboarded]);

  // Browser / Android back button handling
  useEffect(() => {
    const initial: HistState = { route: { name: 'home' }, overlay: null };
    window.history.replaceState(initial, '');
    const onPop = (e: PopStateEvent) => {
      const s = e.state as HistState | null;
      const r = s?.route ?? { name: 'home' };
      const o = s?.overlay ?? null;
      routeRef.current = r;
      overlayRef.current = o;
      setRoute(r);
      setOverlayState(o);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const pushHistory = useCallback((r: Route, o: Overlay) => {
    const state: HistState = { route: r, overlay: o };
    try {
      window.history.pushState(state, '');
    } catch {
      /* ignore */
    }
  }, []);

  const navigate = useCallback(
    (r: Route) => {
      const cur = routeRef.current;
      if (cur.name === r.name && JSON.stringify(cur) === JSON.stringify(r)) return;
      routeRef.current = r;
      setRoute(r);
      pushHistory(r, overlayRef.current);
    },
    [pushHistory],
  );

  const replaceRoute = useCallback((r: Route) => {
    routeRef.current = r;
    overlayRef.current = null;
    setRoute(r);
    setOverlayState(null);
    try {
      window.history.replaceState({ route: r, overlay: null } satisfies HistState, '');
    } catch {
      /* ignore */
    }
  }, []);

  const back = useCallback(() => {
    window.history.back();
  }, []);

  const setOverlay = useCallback(
    (o: Overlay) => {
      if (overlayRef.current === o) return;
      overlayRef.current = o;
      setOverlayState(o);
      if (o === null) {
        try {
          window.history.replaceState(
            { route: routeRef.current, overlay: null } satisfies HistState,
            '',
          );
        } catch {
          /* ignore */
        }
      } else {
        pushHistory(routeRef.current, o);
      }
    },
    [pushHistory],
  );

  const toast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2800);
  }, []);

  const products = useMemo(() => {
    const del = new Set(deleted);
    const base = seed.filter((p) => !del.has(p.id)).map((p) => overrides[p.id] ?? p);
    return [...base, ...userProducts];
  }, [seed, overrides, userProducts, deleted]);

  const index = useMemo(() => buildIndex(products), [products]);

  const productMap = useMemo(() => {
    const m = new Map<string, Product>();
    for (const p of products) m.set(p.id, p);
    return m;
  }, [products]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) counts[p.category] = (counts[p.category] || 0) + 1;
    return counts;
  }, [products]);

  const pricedCount = useMemo(() => products.filter((p) => p.price !== null).length, [products]);

  const pricedByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) if (p.price !== null) counts[p.category] = (counts[p.category] || 0) + 1;
    return counts;
  }, [products]);

  const cartLines = useMemo<CartLine[]>(() => {
    const lines: CartLine[] = [];
    for (const item of cart) {
      const product = productMap.get(item.productId);
      if (!product) continue;
      lines.push({ ...item, product, total: lineTotal(product, item.amount) });
    }
    return lines;
  }, [cart, productMap]);

  const cartCount = useMemo(
    () => cartLines.reduce((s, l) => s + (l.product.priceUnit === 'piece' ? l.amount : 1), 0),
    [cartLines],
  );
  const cartTotal = useMemo(() => cartLines.reduce((s, l) => s + l.total, 0), [cartLines]);

  const addToCart = useCallback(
    (productId: string, amount = 1) => {
      const p = productMap.get(productId);
      if (!p) return;
      setCart((prev) => {
        const found = prev.find((c) => c.productId === productId);
        if (found) {
          return prev.map((c) =>
            c.productId === productId ? { ...c, amount: Math.round((c.amount + amount) * 1000) / 1000 } : c,
          );
        }
        return [...prev, { productId, amount }];
      });
    },
    [productMap],
  );

  const setCartAmount = useCallback((productId: string, amount: number) => {
    setCart((prev) => {
      if (amount <= 0.0001) return prev.filter((c) => c.productId !== productId);
      return prev.map((c) =>
        c.productId === productId ? { ...c, amount: Math.round(amount * 1000) / 1000 } : c,
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [id, ...prev]));
  }, []);

  const saveProduct = useCallback((p: Product) => {
    const next: Product = { ...p, updatedAt: Date.now() };
    if (next.source === 'user') {
      setUserProducts((prev) => {
        const exists = prev.some((x) => x.id === next.id);
        return exists ? prev.map((x) => (x.id === next.id ? next : x)) : [...prev, next];
      });
    } else {
      setOverrides((prev) => ({ ...prev, [next.id]: next }));
      setDeleted((prev) => prev.filter((d) => d !== next.id));
    }
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setUserProducts((prev) => prev.filter((p) => p.id !== id));
    setOverrides((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    setCart((prev) => prev.filter((c) => c.productId !== id));
    setFavorites((prev) => prev.filter((f) => f !== id));
    setSeed((prev) => {
      if (prev.some((p) => p.id === id)) setDeleted((d) => (d.includes(id) ? d : [...d, id]));
      return prev;
    });
  }, []);

  const resetAll = useCallback(() => {
    setOverrides({});
    setUserProducts([]);
    setDeleted([]);
    setCart([]);
    setFavorites([]);
    setRecents([]);
  }, []);

  const addRecent = useCallback((q: string) => {
    const t = q.trim();
    if (!t) return;
    setRecents((prev) => [t, ...prev.filter((x) => x !== t)].slice(0, 8));
  }, []);

  const setOnboardedFn = useCallback(() => setOnboarded(true), []);

  const findBarcode = useCallback((code: string) => findByBarcode(index, code), [index]);

  const search = useCallback(
    (query: string, categoryId?: string, limit?: number) => searchIndex(index, query, categoryId, limit),
    [index],
  );

  const value: StoreValue = {
    ready,
    products,
    index,
    categoryCounts,
    pricedByCategory,
    pricedCount,
    cart,
    cartLines,
    cartCount,
    cartTotal,
    favorites,
    recents,
    onboarded,
    route,
    overlay,
    toasts,
    navigate,
    replaceRoute,
    back,
    setOverlay,
    toast,
    addToCart,
    setCartAmount,
    removeFromCart,
    clearCart,
    toggleFavorite,
    saveProduct,
    deleteProduct,
    resetAll,
    addRecent,
    setOnboarded: setOnboardedFn,
    findBarcode,
    search,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
