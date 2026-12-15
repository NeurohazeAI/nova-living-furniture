import type { BackupFile, Category, Product, Settings, L, StockStatus } from '../types';
import { seedSettings } from '../data/seed';
import { slugify } from './format';

const STOCK: StockStatus[] = ['in_stock', 'low_stock', 'out_of_stock'];
const ICONS = ['gem', 'truck', 'ruler', 'headset', 'shield', 'sparkles'];

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const bool = (v: unknown, d = false) => (typeof v === 'boolean' ? v : d);
const loc = (v: unknown, d: L = { en: '', ar: '' }): L => (isObj(v) ? { en: str(v.en, d.en), ar: str(v.ar, d.ar) } : d);
const strArr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  data?: { products: Product[]; categories: Category[]; settings: Settings };
}

/** Validates a parsed JSON backup. Nothing is applied unless `ok` is true. */
export function validateBackup(raw: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!isObj(raw)) return { ok: false, errors: ['The file is not a valid backup. Expected a JSON object.'], warnings };
  if (raw.app !== 'nova-living-furniture') errors.push('This file was not exported from this website (missing app marker).');
  if (raw.version !== 1) errors.push(`Unsupported backup version: ${String(raw.version)}. Expected 1.`);
  if (!Array.isArray(raw.products)) errors.push('The backup has no "products" list.');
  if (!Array.isArray(raw.categories)) errors.push('The backup has no "categories" list.');
  if (!isObj(raw.settings)) errors.push('The backup has no "settings" section.');
  if (errors.length) return { ok: false, errors, warnings };

  const categories: Category[] = [];
  const catIds = new Set<string>();
  (raw.categories as unknown[]).forEach((c, i) => {
    if (!isObj(c)) return errors.push(`Category #${i + 1} is not an object.`);
    const id = str(c.id);
    const name = loc(c.name);
    if (!id) return errors.push(`Category #${i + 1} has no id.`);
    if (!name.en.trim()) return errors.push(`Category "${id}" needs an English name.`);
    if (catIds.has(id)) return errors.push(`Duplicate category id "${id}".`);
    catIds.add(id);
    categories.push({ id, slug: str(c.slug) || slugify(name.en), name, image: str(c.image), order: num(c.order, i) });
  });
  if (!categories.length && !errors.length) errors.push('The backup contains no categories.');

  const products: Product[] = [];
  const ids = new Set<string>();
  const skus = new Set<string>();
  (raw.products as unknown[]).forEach((p, i) => {
    const label = `Product #${i + 1}`;
    if (!isObj(p)) return errors.push(`${label} is not an object.`);
    const id = str(p.id);
    const name = loc(p.name);
    if (!id) return errors.push(`${label} has no id.`);
    if (!name.en.trim()) return errors.push(`${label} (${id}) needs an English name.`);
    if (ids.has(id)) return errors.push(`Duplicate product id "${id}".`);
    ids.add(id);
    const sku = str(p.sku);
    if (!sku) errors.push(`${label} (${name.en}) has no SKU.`);
    else if (skus.has(sku)) warnings.push(`SKU "${sku}" is used by more than one product.`);
    skus.add(sku);
    const categoryId = str(p.categoryId);
    if (!catIds.has(categoryId)) errors.push(`${label} (${name.en}) refers to a category that does not exist: "${categoryId}".`);
    const price = num(p.price, -1);
    if (price < 0) errors.push(`${label} (${name.en}) needs a price of 0 or more.`);
    const sale = p.salePrice === null || p.salePrice === undefined ? null : num(p.salePrice, -1);
    if (sale !== null && sale < 0) errors.push(`${label} (${name.en}) has an invalid sale price.`);
    const stock = STOCK.includes(p.stock as StockStatus) ? (p.stock as StockStatus) : 'in_stock';
    if (!STOCK.includes(p.stock as StockStatus)) warnings.push(`${name.en}: unknown stock status, set to "in stock".`);
    const colours = Array.isArray(p.colours)
      ? p.colours.filter(isObj).map((x) => ({ name: str(x.name), hex: /^#[0-9a-f]{6}$/i.test(str(x.hex)) ? str(x.hex) : '#CCCCCC' }))
      : [];
    products.push({
      id,
      slug: str(p.slug) || slugify(name.en),
      sku,
      name,
      categoryId,
      price: Math.max(0, price),
      salePrice: sale,
      priceOnRequest: bool(p.priceOnRequest),
      shortDescription: loc(p.shortDescription),
      description: loc(p.description),
      dimensions: str(p.dimensions),
      materials: strArr(p.materials),
      colours,
      stock,
      delivery: loc(p.delivery),
      care: loc(p.care),
      customizable: bool(p.customizable),
      featured: bool(p.featured),
      isNew: bool(p.isNew),
      published: bool(p.published, true),
      images: strArr(p.images),
      createdAt: num(p.createdAt, Date.now()),
    });
  });

  const s = raw.settings as Record<string, unknown>;
  const d = seedSettings();
  const hex = (v: unknown, dflt: string) => (/^#[0-9a-f]{6}$/i.test(str(v)) ? str(v) : dflt);
  const promo = isObj(s.promo) ? s.promo : {};
  const settings: Settings = {
    businessName: loc(s.businessName, d.businessName),
    logo: str(s.logo),
    tagline: loc(s.tagline, d.tagline),
    primaryColour: hex(s.primaryColour, d.primaryColour),
    secondaryColour: hex(s.secondaryColour, d.secondaryColour),
    accentColour: hex(s.accentColour, d.accentColour),
    heroHeading: loc(s.heroHeading, d.heroHeading),
    heroDescription: loc(s.heroDescription, d.heroDescription),
    heroImages: Array.isArray(s.heroImages) ? strArr(s.heroImages) : d.heroImages,
    promo: {
      enabled: bool(promo.enabled, d.promo.enabled),
      badge: loc(promo.badge, d.promo.badge),
      title: loc(promo.title, d.promo.title),
      description: loc(promo.description, d.promo.description),
      image: str(promo.image, d.promo.image),
      buttonLabel: loc(promo.buttonLabel, d.promo.buttonLabel),
    },
    hidePrices: bool(s.hidePrices),
    whatsapp: str(s.whatsapp, d.whatsapp),
    phone: str(s.phone, d.phone),
    email: str(s.email, d.email),
    address: loc(s.address, d.address),
    mapsUrl: str(s.mapsUrl, d.mapsUrl),
    showMapEmbed: bool(s.showMapEmbed),
    openingHours: loc(s.openingHours, d.openingHours),
    instagram: str(s.instagram, d.instagram),
    facebook: str(s.facebook, d.facebook),
    aboutHeading: loc(s.aboutHeading, d.aboutHeading),
    aboutBody: loc(s.aboutBody, d.aboutBody),
    aboutImage: str(s.aboutImage, d.aboutImage),
    services: Array.isArray(s.services)
      ? s.services.filter(isObj).map((x, i) => ({
          id: str(x.id) || `svc-${i}`,
          icon: (ICONS.includes(str(x.icon)) ? str(x.icon) : 'sparkles') as Settings['services'][number]['icon'],
          title: loc(x.title),
          description: loc(x.description),
        }))
      : d.services,
    testimonials: Array.isArray(s.testimonials)
      ? s.testimonials.filter(isObj).map((x, i) => ({ id: str(x.id) || `tst-${i}`, name: str(x.name), location: str(x.location), text: loc(x.text) }))
      : d.testimonials,
  };
  if (!settings.businessName.en.trim()) errors.push('Settings need an English business name.');
  if (!settings.whatsapp.replace(/\D/g, '')) warnings.push('The WhatsApp number is empty, so WhatsApp buttons will not work.');

  if (errors.length) return { ok: false, errors, warnings };
  return { ok: true, errors, warnings, data: { products, categories, settings } };
}

export function parseBackupText(text: string): ValidationResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['That is not valid JSON. Paste the full contents of a backup file.'], warnings: [] };
  }
  return validateBackup(raw);
}

export const makeBackup = (products: Product[], categories: Category[], settings: Settings): BackupFile => ({
  app: 'nova-living-furniture',
  version: 1,
  exportedAt: new Date().toISOString(),
  products,
  categories,
  settings,
});
