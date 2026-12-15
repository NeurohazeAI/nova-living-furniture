import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Category, Product, Settings } from '../types';
import type { CatalogueData, Repository } from './repository';
import { seedCategories, seedProducts, seedSettings } from './seed';

/**
 * SUPABASE BACKEND
 * ----------------
 * Used automatically when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set (see .env.example).
 * Without them the site runs in browser-only demo mode.
 *
 * The anon / publishable key is meant to be public. Safety comes from row-level security in the database:
 * visitors can only read published products; only a signed-in admin can write or upload.
 */
const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabaseEnabled = Boolean(URL && KEY);

const BUCKET = 'product-images';

let client: SupabaseClient | null = null;
export function sb(): SupabaseClient {
  if (!client) {
    if (!URL || !KEY) throw new Error('Supabase is not configured.');
    client = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  }
  return client;
}

/* ---------- auth helpers (admin sign-in) ---------- */
export const auth = {
  async session() {
    const { data } = await sb().auth.getSession();
    return data.session;
  },
  onChange(cb: () => void) {
    const { data } = sb().auth.onAuthStateChange(() => cb());
    return () => data.subscription.unsubscribe();
  },
  async signIn(email: string, password: string) {
    const { error } = await sb().auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  },
  /** Returns true when a session exists straight away (email confirmation switched off). */
  async signUp(email: string, password: string) {
    const { data, error } = await sb().auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    return Boolean(data.session);
  },
  async signOut() { await sb().auth.signOut(); },
  async changePassword(password: string) {
    const { error } = await sb().auth.updateUser({ password });
    if (error) throw new Error(error.message);
  },
  async isAdmin(): Promise<boolean> {
    const { data, error } = await sb().rpc('is_admin');
    return !error && data === true;
  },
  async hasAdmin(): Promise<boolean> {
    const { data, error } = await sb().rpc('has_admin');
    return !error && data === true;
  },
  async claim(code: string) {
    const { error } = await sb().rpc('claim_admin', { setup_code: code });
    if (error) throw new Error(error.message);
  },
};

/* ---------- helpers ---------- */
function fail(error: { message: string; code?: string } | null, what: string): asserts error is null {
  if (!error) return;
  const denied = error.code === '42501' || /row-level security|permission denied/i.test(error.message);
  throw new Error(denied ? 'You are not signed in as the admin. Sign in again and retry.' : `Could not ${what}: ${error.message}`);
}

function withDefaults(stored: Partial<Settings> | null): Settings {
  const d = seedSettings();
  if (!stored) return d;
  return { ...d, ...stored, promo: { ...d.promo, ...(stored.promo ?? {}) } };
}

const chunk = <T,>(a: T[], n = 100): T[][] => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

export class SupabaseRepository implements Repository {
  private initialized = false;
  private snap = { products: new Map<string, string>(), categories: new Map<string, string>(), settings: '' };
  private uploaded = new Map<string, string>(); // data URI -> public URL, so a photo is uploaded once

  /** Upload a data: image to Storage and return its public URL. */
  private async upload(dataUri: string): Promise<string> {
    const hit = this.uploaded.get(dataUri);
    if (hit) return hit;
    const blob = await (await fetch(dataUri)).blob();
    const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
    const { error } = await sb().storage.from(BUCKET).upload(path, blob, { contentType: blob.type || 'image/jpeg', cacheControl: '31536000' });
    if (error) {
      const denied = /row-level security|unauthorized|not allowed/i.test(error.message);
      throw new Error(denied ? 'You are not signed in as the admin. Sign in again and retry.' : `Could not upload the image: ${error.message}`);
    }
    const url = sb().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    this.uploaded.set(dataUri, url);
    return url;
  }

  /** Walk any value and replace embedded data: images with Storage URLs. */
  private async normalize<T>(value: T): Promise<T> {
    if (typeof value === 'string') {
      return (value.startsWith('data:image/') ? await this.upload(value) : value) as T;
    }
    if (Array.isArray(value)) return (await Promise.all(value.map((v) => this.normalize(v)))) as T;
    if (value && typeof value === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = await this.normalize(v);
      return out as T;
    }
    return value;
  }

  async load(): Promise<CatalogueData> {
    const [p, c, s] = await Promise.all([
      sb().from('products').select('id,data,published,position').order('position', { ascending: true }),
      sb().from('categories').select('id,data,sort_order').order('sort_order', { ascending: true }),
      sb().from('site_settings').select('data').eq('id', 1).maybeSingle(),
    ]);
    if (p.error || c.error || s.error) throw new Error('Could not load the catalogue.');

    this.initialized = Boolean(s.data);
    if (!this.initialized) return { products: seedProducts(), categories: seedCategories(), settings: seedSettings() };

    const products = (p.data ?? []).map((r) => r.data as Product);
    const categories = (c.data ?? []).map((r) => r.data as Category);
    const settings = withDefaults((s.data?.data as Partial<Settings>) ?? null);

    this.snap.products = new Map((p.data ?? []).map((r) => [r.id as string, JSON.stringify({ id: r.id, data: r.data, published: r.published, position: r.position })]));
    this.snap.categories = new Map((c.data ?? []).map((r) => [r.id as string, JSON.stringify({ id: r.id, data: r.data, sort_order: r.sort_order })]));
    this.snap.settings = JSON.stringify(s.data?.data ?? null);
    return { products, categories, settings };
  }

  /** First admin write on an empty database: store the sample catalogue first so nothing disappears. */
  private async ensureInit() {
    if (this.initialized) return;
    await this.writeAll({ products: seedProducts(), categories: seedCategories(), settings: seedSettings() });
  }

  private async writeProducts(products: Product[]) {
    const rows: { id: string; data: Product; published: boolean; position: number }[] = [];
    for (let i = 0; i < products.length; i++) {
      const data = await this.normalize(products[i]);
      const row = { id: data.id, data, published: data.published, position: i };
      if (this.snap.products.get(row.id) !== JSON.stringify(row)) rows.push(row);
    }
    for (const part of chunk(rows)) fail((await sb().from('products').upsert(part)).error, 'save products');
    const keep = new Set(products.map((x) => x.id));
    const gone = [...this.snap.products.keys()].filter((id) => !keep.has(id));
    for (const part of chunk(gone)) fail((await sb().from('products').delete().in('id', part)).error, 'delete products');
    const next = new Map(this.snap.products);
    for (const r of rows) next.set(r.id, JSON.stringify(r));
    for (const id of gone) next.delete(id);
    this.snap.products = next;
  }

  private async writeCategories(categories: Category[]) {
    const rows: { id: string; data: Category; sort_order: number }[] = [];
    for (const c of categories) {
      const data = await this.normalize(c);
      const row = { id: data.id, data, sort_order: data.order };
      if (this.snap.categories.get(row.id) !== JSON.stringify(row)) rows.push(row);
    }
    for (const part of chunk(rows)) fail((await sb().from('categories').upsert(part)).error, 'save categories');
    const keep = new Set(categories.map((x) => x.id));
    const gone = [...this.snap.categories.keys()].filter((id) => !keep.has(id));
    for (const part of chunk(gone)) fail((await sb().from('categories').delete().in('id', part)).error, 'delete categories');
    const next = new Map(this.snap.categories);
    for (const r of rows) next.set(r.id, JSON.stringify(r));
    for (const id of gone) next.delete(id);
    this.snap.categories = next;
  }

  private async writeSettings(settings: Settings) {
    const data = await this.normalize(settings);
    const json = JSON.stringify(data);
    if (this.initialized && json === this.snap.settings) return;
    fail((await sb().from('site_settings').upsert({ id: 1, data })).error, 'save settings');
    this.snap.settings = json;
    this.initialized = true;
  }

  private async writeAll(d: CatalogueData) {
    await this.writeCategories(d.categories);
    await this.writeProducts(d.products);
    await this.writeSettings(d.settings);
  }

  async saveProducts(products: Product[]) { await this.ensureInit(); await this.writeProducts(products); }
  async saveCategories(categories: Category[]) { await this.ensureInit(); await this.writeCategories(categories); }
  async saveSettings(settings: Settings) { await this.ensureInit(); await this.writeSettings(settings); }
  async replaceAll(data: CatalogueData) { await this.writeAll(data); }
  usage() { return null; }
}
