import type { Category, Product, ProductFilters } from '../types';
import { effectivePrice } from './format';

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[ً-ٰٟ]/g, '').trim();

export function matchesQuery(p: Product, q: string, cats: Category[]) {
  const needle = norm(q);
  if (!needle) return true;
  const cat = cats.find((c) => c.id === p.categoryId);
  const hay = norm([p.name.en, p.name.ar, p.sku, p.shortDescription.en, p.shortDescription.ar, p.materials.join(' '), cat?.name.en ?? '', cat?.name.ar ?? '', p.colours.map((c) => c.name).join(' ')].join(' '));
  return needle.split(/\s+/).every((w) => hay.includes(w));
}

export function applyFilters(all: Product[], f: ProductFilters, cats: Category[]) {
  let list = all.filter((p) => {
    if (f.categoryId && p.categoryId !== f.categoryId) return false;
    if (!matchesQuery(p, f.query, cats)) return false;
    if (f.stock.length && !f.stock.includes(p.stock)) return false;
    if (f.materials.length && !f.materials.some((m) => p.materials.includes(m))) return false;
    const price = effectivePrice(p).current;
    if (f.minPrice !== null && price < f.minPrice) return false;
    if (f.maxPrice !== null && price > f.maxPrice) return false;
    return true;
  });
  const price = (p: Product) => effectivePrice(p).current;
  list = [...list];
  if (f.sort === 'newest') list.sort((a, b) => b.createdAt - a.createdAt);
  else if (f.sort === 'price-asc') list.sort((a, b) => price(a) - price(b));
  else if (f.sort === 'price-desc') list.sort((a, b) => price(b) - price(a));
  else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt - a.createdAt);
  return list;
}

export const hasActiveFilters = (f: ProductFilters) =>
  !!(f.query || f.categoryId || f.minPrice !== null || f.maxPrice !== null || f.stock.length || f.materials.length || f.sort !== 'featured');

export const priceBounds = (all: Product[]) => {
  if (!all.length) return { min: 0, max: 1000 };
  const prices = all.map((p) => effectivePrice(p).current);
  return { min: Math.floor(Math.min(...prices) / 50) * 50, max: Math.ceil(Math.max(...prices) / 100) * 100 };
};

export const allMaterials = (all: Product[]) => Array.from(new Set(all.flatMap((p) => p.materials))).sort();
