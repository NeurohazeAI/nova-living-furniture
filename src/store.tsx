import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Category, Lang, Product, ProductFilters, Settings, L } from './types';
import {
  repository, backend, seedData, loadWishlist, saveWishlist, loadLang, saveLang, isPersistent, StorageFullError, type CatalogueData,
} from './data/repository';
import { translate, pick, type TKey } from './lib/i18n';
import { hexToRgbTriplet, mixTriplet, newId, slugify } from './lib/format';

export type Result = { ok: true } | { ok: false; error: string };
export type ToastKind = 'success' | 'error' | 'info';
interface ToastItem { id: number; message: string; kind: ToastKind }

export const defaultFilters = (): ProductFilters => ({
  query: '', categoryId: '', minPrice: null, maxPrice: null, stock: [], materials: [], sort: 'featured',
});

interface Store {
  ready: boolean;
  persistent: boolean;
  backend: 'supabase' | 'local';
  /** Re-read the catalogue (after an admin signs in, so unpublished products show up). */
  reload: () => Promise<void>;
  isAdmin: boolean;
  setAdmin: (v: boolean) => void;
  products: Product[];
  publishedProducts: Product[];
  categories: Category[];
  settings: Settings;
  lang: Lang;
  dir: 'ltr' | 'rtl';
  setLang: (l: Lang) => void;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
  p: (v: L | undefined) => string;
  wishlist: string[];
  toggleWishlist: (id: string, name?: string) => void;
  clearWishlist: () => void;
  filters: ProductFilters;
  setFilters: (f: Partial<ProductFilters>) => void;
  resetFilters: () => void;
  toasts: ToastItem[];
  toast: (message: string, kind?: ToastKind) => void;
  dismissToast: (id: number) => void;
  saveProduct: (p: Product) => Promise<Result>;
  patchProduct: (id: string, patch: Partial<Product>) => Promise<Result>;
  deleteProduct: (id: string) => Promise<Result>;
  duplicateProduct: (id: string) => Promise<Result & { id?: string }>;
  saveCategory: (c: Category) => Promise<Result>;
  deleteCategory: (id: string) => Promise<Result>;
  moveCategory: (id: string, delta: -1 | 1) => Promise<Result>;
  updateSettings: (patch: Partial<Settings>) => Promise<Result>;
  replaceAll: (data: CatalogueData) => Promise<Result>;
  resetDemo: () => Promise<Result>;
}

const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
};

const sortCats = (c: Category[]) => [...c].sort((a, b) => a.order - b.order);
const errMsg = (e: unknown) => (e instanceof StorageFullError ? e.message : e instanceof Error ? e.message : 'Something went wrong while saving.');

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<CatalogueData>(() => (backend === 'supabase' ? { ...seedData(), products: [], categories: [] } : seedData()));
  const dataRef = useRef(data);
  dataRef.current = data;
  const [lang, setLangState] = useState<Lang>(() => loadLang());
  const [wishlist, setWishlist] = useState<string[]>(() => loadWishlist());
  const [filters, setFiltersState] = useState<ProductFilters>(defaultFilters);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isAdmin, setAdmin] = useState(false);
  const toastId = useRef(0);

  // initial async load (a real database would be async too)
  const reload = useCallback(async () => {
    try {
      const d = await repository.load();
      dataRef.current = d;
      setData(d);
    } catch (e) {
      console.warn(e);
    } finally {
      setReady(true);
    }
  }, []);
  useEffect(() => { void reload(); }, [reload]);

  // language, direction, fonts
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  // brand colours as CSS variables
  const { primaryColour, secondaryColour, accentColour } = data.settings;
  useEffect(() => {
    const r = document.documentElement.style;
    const set = (name: string, hex: string, fallback: string) => r.setProperty(name, hexToRgbTriplet(hex) ?? fallback);
    set('--ink', primaryColour, '34 36 32');
    set('--olive', secondaryColour, '104 115 93');
    set('--gold', accentColour, '184 155 114');
    r.setProperty('--ink-soft', mixTriplet(primaryColour, '#F8F5F0', 0.32) ?? '88 91 84');
    r.setProperty('--olive-deep', mixTriplet(secondaryColour, '#000000', 0.22) ?? '81 90 72');
    r.setProperty('--gold-deep', mixTriplet(accentColour, '#000000', 0.38) ?? '114 96 70');
  }, [primaryColour, secondaryColour, accentColour]);

  const toast = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6500 : 3200);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  /** Apply a change to state, persist it, and roll back with a clear error if storage refuses. */
  const commit = useCallback(async (next: Partial<CatalogueData>, persist: () => Promise<void>): Promise<Result> => {
    const prev = dataRef.current;
    const merged = { ...prev, ...next };
    dataRef.current = merged;
    setData(merged);
    try {
      await persist();
      return { ok: true };
    } catch (e) {
      dataRef.current = prev;
      setData(prev);
      const error = errMsg(e);
      toast(error, 'error');
      return { ok: false, error };
    }
  }, [toast]);

  const saveProduct = useCallback(async (prod: Product) => {
    const cur = dataRef.current.products;
    const exists = cur.some((x) => x.id === prod.id);
    const next = exists ? cur.map((x) => (x.id === prod.id ? prod : x)) : [prod, ...cur];
    const res = await commit({ products: next }, () => repository.saveProducts(next));
    if (res.ok) toast(exists ? 'Product updated' : 'Product added');
    return res;
  }, [commit, toast]);

  const patchProduct = useCallback(async (id: string, patch: Partial<Product>) => {
    const next = dataRef.current.products.map((x) => (x.id === id ? { ...x, ...patch } : x));
    const res = await commit({ products: next }, () => repository.saveProducts(next));
    if (res.ok) toast('Saved');
    return res;
  }, [commit, toast]);

  const deleteProduct = useCallback(async (id: string) => {
    const next = dataRef.current.products.filter((x) => x.id !== id);
    const res = await commit({ products: next }, () => repository.saveProducts(next));
    if (res.ok) {
      setWishlist((w) => { const n = w.filter((x) => x !== id); saveWishlist(n); return n; });
      toast('Product deleted');
    }
    return res;
  }, [commit, toast]);

  const duplicateProduct = useCallback(async (id: string) => {
    const src = dataRef.current.products.find((x) => x.id === id);
    if (!src) return { ok: false as const, error: 'Product not found.' };
    const nid = newId('prod');
    const copy: Product = {
      ...JSON.parse(JSON.stringify(src)),
      id: nid,
      slug: `${src.slug}-copy-${nid.slice(-4)}`,
      sku: `${src.sku}-COPY`,
      name: { en: `${src.name.en} (copy)`, ar: src.name.ar ? `${src.name.ar} (نسخة)` : '' },
      published: false,
      featured: false,
      createdAt: Date.now(),
    };
    const next = [copy, ...dataRef.current.products];
    const res = await commit({ products: next }, () => repository.saveProducts(next));
    if (res.ok) toast('Product duplicated as a hidden draft');
    return res.ok ? { ok: true as const, id: nid } : res;
  }, [commit, toast]);

  const saveCategory = useCallback(async (cat: Category) => {
    const cur = dataRef.current.categories;
    const exists = cur.some((x) => x.id === cat.id);
    const next = exists ? cur.map((x) => (x.id === cat.id ? cat : x)) : [...cur, { ...cat, order: cur.length }];
    const res = await commit({ categories: next }, () => repository.saveCategories(next));
    if (res.ok) toast(exists ? 'Category updated' : 'Category added');
    return res;
  }, [commit, toast]);

  const deleteCategory = useCallback(async (id: string): Promise<Result> => {
    const used = dataRef.current.products.filter((p) => p.categoryId === id).length;
    if (used > 0) {
      const error = `This category contains ${used} product${used === 1 ? '' : 's'}. Move or delete them first.`;
      toast(error, 'error');
      return { ok: false, error };
    }
    const next = sortCats(dataRef.current.categories.filter((c) => c.id !== id)).map((c, i) => ({ ...c, order: i }));
    const res = await commit({ categories: next }, () => repository.saveCategories(next));
    if (res.ok) toast('Category deleted');
    return res;
  }, [commit, toast]);

  const moveCategory = useCallback(async (id: string, delta: -1 | 1) => {
    const sorted = sortCats(dataRef.current.categories);
    const i = sorted.findIndex((c) => c.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= sorted.length) return { ok: true } as Result;
    [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
    const next = sorted.map((c, k) => ({ ...c, order: k }));
    return commit({ categories: next }, () => repository.saveCategories(next));
  }, [commit]);

  const updateSettings = useCallback(async (patch: Partial<Settings>) => {
    const next = { ...dataRef.current.settings, ...patch };
    const res = await commit({ settings: next }, () => repository.saveSettings(next));
    if (res.ok) toast('Settings saved');
    return res;
  }, [commit, toast]);

  const replaceAll = useCallback(async (d: CatalogueData) => {
    const res = await commit(d, () => repository.replaceAll(d));
    if (res.ok) setFiltersState(defaultFilters());
    return res;
  }, [commit]);

  const resetDemo = useCallback(async () => {
    const res = await replaceAll(seedData());
    if (res.ok) toast('Demo data restored');
    return res;
  }, [replaceAll, toast]);

  const setLang = useCallback((l: Lang) => { setLangState(l); saveLang(l); }, []);
  const t = useCallback((key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
  const p = useCallback((v: L | undefined) => pick(v, lang), [lang]);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((w) => {
      const has = w.includes(id);
      const n = has ? w.filter((x) => x !== id) : [...w, id];
      saveWishlist(n);
      toast(translate(lang, has ? 'removedFromWishlist' : 'addedToWishlist'), 'info');
      return n;
    });
  }, [lang, toast]);
  const clearWishlist = useCallback(() => { setWishlist([]); saveWishlist([]); toast(translate(lang, 'wishlistCleared'), 'info'); }, [lang, toast]);

  const setFilters = useCallback((f: Partial<ProductFilters>) => setFiltersState((cur) => ({ ...cur, ...f })), []);
  const resetFilters = useCallback(() => setFiltersState(defaultFilters()), []);

  const categories = useMemo(() => sortCats(data.categories), [data.categories]);
  const publishedProducts = useMemo(() => data.products.filter((x) => x.published), [data.products]);

  const value: Store = {
    ready, persistent: isPersistent(), backend, reload, isAdmin, setAdmin, products: data.products, publishedProducts, categories, settings: data.settings,
    lang, dir, setLang, t, p, wishlist, toggleWishlist, clearWishlist, filters, setFilters, resetFilters,
    toasts, toast, dismissToast, saveProduct, patchProduct, deleteProduct, duplicateProduct, saveCategory, deleteCategory,
    moveCategory, updateSettings, replaceAll, resetDemo,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export { slugify };
