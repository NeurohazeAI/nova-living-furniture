import type { Product, Lang, Settings } from '../types';
import { translate, pick } from './i18n';

export const formatNumber = (n: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(n));
export const formatAED = (n: number) => `AED ${formatNumber(n)}`;

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Price to show: sale price when valid and lower than the regular price. */
export function effectivePrice(p: Product) {
  const onSale = p.salePrice !== null && p.salePrice > 0 && p.salePrice < p.price;
  return { onSale, current: onSale ? (p.salePrice as number) : p.price, regular: p.price };
}

export const priceHidden = (p: Product, s: Settings) => s.hidePrices || p.priceOnRequest;

export const waDigits = (n: string) => n.replace(/\D/g, '');

/** Opens WhatsApp with a pre-filled message. Nothing is sent until the customer presses send. */
export const whatsappLink = (number: string, text: string) => {
  const d = waDigits(number);
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
};

export function productMessage(p: Product, s: Settings, lang: Lang) {
  const name = pick(p.name, lang);
  if (priceHidden(p, s)) return translate(lang, 'messageProductNoPrice', { name, sku: p.sku });
  return translate(lang, 'messageProduct', { name, sku: p.sku, price: formatNumber(effectivePrice(p).current) });
}

export function wishlistMessage(items: Product[], s: Settings, lang: Lang) {
  const lines = items.map((p, i) => {
    const price = priceHidden(p, s) ? '' : `, ${formatAED(effectivePrice(p).current)}`;
    return `${i + 1}. ${pick(p.name, lang)} (${p.sku}${price})`;
  });
  return [translate(lang, 'messageWishlistIntro'), ...lines, '', translate(lang, 'messageWishlistOutro')].join('\n');
}

export const directionsUrl = (s: Settings, lang: Lang) =>
  s.mapsUrl.trim() || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(pick(s.address, lang))}`;

export function mapEmbedUrl(s: Settings) {
  const u = s.mapsUrl.trim();
  if (u.includes('/maps/embed')) return u;
  return `https://www.google.com/maps?q=${encodeURIComponent(pick(s.address, 'en'))}&output=embed`;
}

export const safeUrl = (u: string) => (/^https?:\/\//i.test(u.trim()) ? u.trim() : '');

export const hexToRgbTriplet = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

export const rtlDigits = (s: string) => s; // numbers stay Latin in both languages on purpose

/** Mix a hex colour with another (default black) and return an "r g b" triplet for CSS variables. */
export const mixTriplet = (hex: string, withHex: string, t: number) => {
  const a = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const b = /^#?([0-9a-f]{6})$/i.exec(withHex.trim());
  if (!a || !b) return null;
  const A = parseInt(a[1], 16), B = parseInt(b[1], 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t);
  return `${ch(16)} ${ch(8)} ${ch(0)}`;
};
