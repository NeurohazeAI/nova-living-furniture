import type { Category, Product, Settings } from '../types';
import { seedCategories, seedProducts, seedSettings } from './seed';
import { SupabaseRepository, supabaseEnabled } from './supabase';

/**
 * DATA LAYER
 * ----------
 * The whole app talks to storage only through the `Repository` interface below.
 * The demo uses `LocalStorageRepository`. To go to production, write a `SupabaseRepository`
 * that implements the same interface (see docs/SUPABASE-MIGRATION.md) and export it as `repository`.
 * No component needs to change.
 *
 * Wishlist and language are per-visitor preferences and stay in the browser even in production.
 */
export interface CatalogueData {
  products: Product[];
  categories: Category[];
  settings: Settings;
}

export class StorageFullError extends Error {
  constructor() {
    super('Browser storage is full. Remove some images or products, or export a backup, then try again.');
  }
}

export interface Repository {
  load(): Promise<CatalogueData>;
  saveProducts(products: Product[]): Promise<void>;
  saveCategories(categories: Category[]): Promise<void>;
  saveSettings(settings: Settings): Promise<void>;
  /** Replace everything at once (import or reset). */
  replaceAll(data: CatalogueData): Promise<void>;
  /** Approximate storage use, for the dashboard. `null` if not measurable. */
  usage(): { usedBytes: number; limitBytes: number } | null;
}

const KEYS = {
  products: 'nova.products.v1',
  categories: 'nova.categories.v1',
  settings: 'nova.settings.v1',
  wishlist: 'nova.wishlist.v1',
  lang: 'nova.lang.v1',
} as const;

/** localStorage can be missing or throw (private mode, sandboxed frames). Fall back to memory so the app still works. */
const memory = new Map<string, string>();
let storageOk: boolean | null = null;
function ls(): Storage | null {
  if (storageOk === false) return null;
  try {
    const s = window.localStorage;
    const k = '__nova_probe__';
    s.setItem(k, '1');
    s.removeItem(k);
    storageOk = true;
    return s;
  } catch {
    storageOk = false;
    return null;
  }
}
export const isPersistent = () => supabaseEnabled || ls() !== null;

export function readKey(key: string): string | null {
  const s = ls();
  try {
    return s ? s.getItem(key) : memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}
export function writeKey(key: string, value: string) {
  const s = ls();
  if (!s) {
    memory.set(key, value);
    return;
  }
  try {
    s.setItem(key, value);
  } catch (e) {
    const name = (e as { name?: string })?.name ?? '';
    const code = (e as { code?: number })?.code;
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22 || code === 1014) throw new StorageFullError();
    memory.set(key, value);
  }
}
export function removeKey(key: string) {
  memory.delete(key);
  try { ls()?.removeItem(key); } catch { /* ignore */ }
}

function readJson<T>(key: string): T | null {
  const raw = readKey(key);
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

/** Fill in fields added in newer versions so old saved data keeps working. */
function withDefaults(stored: Partial<Settings> | null): Settings {
  const d = seedSettings();
  if (!stored) return d;
  return { ...d, ...stored, promo: { ...d.promo, ...(stored.promo ?? {}) } };
}

export class LocalStorageRepository implements Repository {
  async load(): Promise<CatalogueData> {
    const products = readJson<Product[]>(KEYS.products);
    const categories = readJson<Category[]>(KEYS.categories);
    const settings = readJson<Partial<Settings>>(KEYS.settings);
    return {
      products: products ?? seedProducts(),
      categories: categories ?? seedCategories(),
      settings: withDefaults(settings),
    };
  }
  async saveProducts(products: Product[]) { writeKey(KEYS.products, JSON.stringify(products)); }
  async saveCategories(categories: Category[]) { writeKey(KEYS.categories, JSON.stringify(categories)); }
  async saveSettings(settings: Settings) { writeKey(KEYS.settings, JSON.stringify(settings)); }
  async replaceAll(data: CatalogueData) {
    // Write to a snapshot first so a quota error halfway does not leave mixed data behind.
    const before = { p: readKey(KEYS.products), c: readKey(KEYS.categories), s: readKey(KEYS.settings) };
    try {
      writeKey(KEYS.products, JSON.stringify(data.products));
      writeKey(KEYS.categories, JSON.stringify(data.categories));
      writeKey(KEYS.settings, JSON.stringify(data.settings));
    } catch (e) {
      for (const [k, v] of [[KEYS.products, before.p], [KEYS.categories, before.c], [KEYS.settings, before.s]] as const) {
        try { v === null ? removeKey(k) : writeKey(k, v); } catch { /* best effort */ }
      }
      throw e;
    }
  }
  usage() {
    if (!ls()) return null;
    let used = 0;
    for (const k of [KEYS.products, KEYS.categories, KEYS.settings]) used += (readKey(k) ?? '').length * 2;
    return { usedBytes: used, limitBytes: 5 * 1024 * 1024 };
  }
}

export const seedData = (): CatalogueData => ({ products: seedProducts(), categories: seedCategories(), settings: seedSettings() });

/** Shared Supabase database when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set, otherwise browser-only demo storage. */
export const backend: 'supabase' | 'local' = supabaseEnabled ? 'supabase' : 'local';
export const repository: Repository = supabaseEnabled ? new SupabaseRepository() : new LocalStorageRepository();

/* ----- visitor preferences (always local) ----- */
export const loadWishlist = (): string[] => {
  const v = readJson<unknown>(KEYS.wishlist);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
};
export const saveWishlist = (ids: string[]) => { try { writeKey(KEYS.wishlist, JSON.stringify(ids)); } catch { /* ignore */ } };
export const loadLang = (): 'en' | 'ar' => (readKey(KEYS.lang) === 'ar' ? 'ar' : 'en');
export const saveLang = (l: 'en' | 'ar') => { try { writeKey(KEYS.lang, l); } catch { /* ignore */ } };
