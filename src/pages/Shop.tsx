import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../store';
import { ProductCard } from '../components/ProductCard';
import { Modal, ProductCardSkeleton } from '../components/ui';
import { allMaterials, applyFilters, hasActiveFilters, priceBounds } from '../lib/catalog';
import { formatNumber } from '../lib/format';
import { materialLabel } from '../lib/i18n';
import type { ProductFilters, StockStatus } from '../types';

function FilterPanel({ idPrefix }: { idPrefix: string }) {
  const { publishedProducts, categories, filters, setFilters, t, p, lang } = useStore();
  const bounds = useMemo(() => priceBounds(publishedProducts), [publishedProducts]);
  const mats = useMemo(() => allMaterials(publishedProducts), [publishedProducts]);
  const lo = Math.max(bounds.min, filters.minPrice ?? bounds.min);
  const hi = Math.min(bounds.max, filters.maxPrice ?? bounds.max);
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const stocks: { v: StockStatus; k: 'inStock' | 'lowStock' | 'outOfStock' }[] = [
    { v: 'in_stock', k: 'inStock' }, { v: 'low_stock', k: 'lowStock' }, { v: 'out_of_stock', k: 'outOfStock' },
  ];
  const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <fieldset className="border-b border-ink/10 py-6 first:pt-0 last:border-0">
      <legend className="mb-4 font-serif text-[1.25rem] font-medium">{title}</legend>
      {children}
    </fieldset>
  );
  const Check_ = ({ checked, onChange, label, id }: { checked: boolean; onChange: () => void; label: string; id: string }) => (
    <label htmlFor={id} className="flex min-h-[40px] cursor-pointer items-center gap-3 text-[0.95rem]">
      <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={onChange} />
      <span className="flex h-5 w-5 items-center justify-center rounded-md border border-ink/30 bg-white transition peer-checked:border-olive peer-checked:bg-olive peer-focus-visible:ring-2 peer-focus-visible:ring-gold-deep"><Check size={13} className={`text-white ${checked ? 'opacity-100' : 'opacity-0'}`} strokeWidth={3} /></span>
      {label}
    </label>
  );
  return (
    <div>
      <Group title={t('category')}>
        <div role="radiogroup" aria-label={t('category')} className="flex flex-wrap gap-2">
          {[{ id: '', label: t('allCategories') }, ...categories.map((c) => ({ id: c.id, label: p(c.name) }))].map((c) => (
            <button key={c.id || 'all'} type="button" role="radio" aria-checked={filters.categoryId === c.id} onClick={() => setFilters({ categoryId: c.id })} data-testid={`filter-cat-${c.id || 'all'}`}
              className={`min-h-[40px] rounded-full border px-4 text-[0.88rem] transition ${filters.categoryId === c.id ? 'border-ink bg-ink text-ivory' : 'border-ink/20 hover:border-ink'}`}>
              {c.label}
            </button>
          ))}
        </div>
      </Group>
      <Group title={t('priceRange')}>
        <div className="flex items-center justify-between text-sm font-medium">
          <bdi>AED {formatNumber(lo)}</bdi><bdi>AED {formatNumber(hi)}</bdi>
        </div>
        <div className="mt-3 space-y-1">
          <label htmlFor={`${idPrefix}-min`} className="sr-only">{t('minPrice')}</label>
          <input id={`${idPrefix}-min`} type="range" min={bounds.min} max={bounds.max} step={50} value={lo} className="h-8 w-full accent-olive" data-testid="price-min"
            onChange={(e) => { const v = Math.min(Number(e.target.value), hi); setFilters({ minPrice: v <= bounds.min ? null : v }); }} />
          <label htmlFor={`${idPrefix}-max`} className="sr-only">{t('maxPrice')}</label>
          <input id={`${idPrefix}-max`} type="range" min={bounds.min} max={bounds.max} step={50} value={hi} className="h-8 w-full accent-olive" data-testid="price-max"
            onChange={(e) => { const v = Math.max(Number(e.target.value), lo); setFilters({ maxPrice: v >= bounds.max ? null : v }); }} />
        </div>
        <div className="mt-1 flex justify-between text-xs text-ink/50"><span>{t('minPrice')}</span><span>{t('maxPrice')}</span></div>
      </Group>
      <Group title={t('availability')}>
        {stocks.map((s) => <Check_ key={s.v} id={`${idPrefix}-st-${s.v}`} checked={filters.stock.includes(s.v)} onChange={() => setFilters({ stock: toggle(filters.stock, s.v) })} label={t(s.k)} />)}
      </Group>
      <Group title={t('material')}>
        {mats.map((m) => <Check_ key={m} id={`${idPrefix}-m-${m}`} checked={filters.materials.includes(m)} onChange={() => setFilters({ materials: toggle(filters.materials, m) })} label={materialLabel(m, lang)} />)}
      </Group>
    </div>
  );
}

export default function Shop() {
  const { publishedProducts, categories, filters, setFilters, resetFilters, t, p, ready, lang } = useStore();
  const [sheet, setSheet] = useState(false);
  const results = useMemo(() => applyFilters(publishedProducts, filters, categories), [publishedProducts, filters, categories]);
  const activeCat = categories.find((c) => c.id === filters.categoryId);
  const bounds = useMemo(() => priceBounds(publishedProducts), [publishedProducts]);
  useEffect(() => { if (!sheet) return; }, [sheet]);
  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (filters.query) chips.push({ key: 'q', label: `“${filters.query}”`, clear: () => setFilters({ query: '' }) });
  if (activeCat) chips.push({ key: 'c', label: p(activeCat.name), clear: () => setFilters({ categoryId: '' }) });
  if (filters.minPrice !== null || filters.maxPrice !== null) chips.push({ key: 'p', label: `AED ${formatNumber(filters.minPrice ?? bounds.min)} - ${formatNumber(filters.maxPrice ?? bounds.max)}`, clear: () => setFilters({ minPrice: null, maxPrice: null }) });
  filters.stock.forEach((s) => chips.push({ key: `s-${s}`, label: t(s === 'in_stock' ? 'inStock' : s === 'low_stock' ? 'lowStock' : 'outOfStock'), clear: () => setFilters({ stock: filters.stock.filter((x) => x !== s) }) }));
  filters.materials.forEach((m) => chips.push({ key: `m-${m}`, label: materialLabel(m, lang), clear: () => setFilters({ materials: filters.materials.filter((x) => x !== m) }) }));
  const active = hasActiveFilters(filters);
  const n = results.length;

  return (
    <div className="container-x pb-10 pt-8 sm:pt-12">
      <header className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow mb-3">{t('shop')}</p>
          <h1 className="h-display text-[2.6rem] sm:text-[3.4rem]">{activeCat ? p(activeCat.name) : t('shop')}</h1>
          <p className="mt-2 text-ink-soft" aria-live="polite" data-testid="result-count"><span className="font-medium text-ink">{n}</span> {n === 1 ? t('resultSingular') : t('resultPlural')}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:w-[640px]">
          <div className="relative flex-1">
            <label htmlFor="shop-search" className="sr-only">{t('search')}</label>
            <Search size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink/45" />
            <input id="shop-search" type="search" value={filters.query} onChange={(e) => setFilters({ query: e.target.value })} placeholder={t('searchPlaceholder')} className="input ps-11" data-testid="shop-search" autoComplete="off" />
          </div>
          <div className="flex gap-3">
            <div className="relative flex-1 sm:flex-none">
              <label htmlFor="shop-sort" className="sr-only">{t('sortBy')}</label>
              <select id="shop-sort" value={filters.sort} onChange={(e) => setFilters({ sort: e.target.value as ProductFilters['sort'] })} className="input appearance-none pe-10 sm:w-[210px]" data-testid="shop-sort">
                <option value="featured">{t('sortFeatured')}</option>
                <option value="newest">{t('sortNewest')}</option>
                <option value="price-asc">{t('sortPriceAsc')}</option>
                <option value="price-desc">{t('sortPriceDesc')}</option>
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-ink/50" />
            </div>
            <button type="button" className="btn-outline lg:hidden" onClick={() => setSheet(true)} data-testid="open-filters"><SlidersHorizontal size={16} />{t('filters')}</button>
          </div>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[270px_1fr] xl:grid-cols-[290px_1fr]">
        <aside className="hidden lg:block" aria-label={t('filters')}>
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-card bg-white p-6 shadow-soft">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="eyebrow">{t('filters')}</h2>
              {active && <button onClick={resetFilters} className="text-sm font-medium text-gold-deep underline-offset-4 hover:underline" data-testid="clear-filters">{t('clearFilters')}</button>}
            </div>
            <FilterPanel idPrefix="d" />
          </div>
        </aside>

        <section aria-label={t('shop')}>
          {chips.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button key={c.key} onClick={c.clear} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-olive/10 px-3.5 text-[0.82rem] text-olive-deep transition hover:bg-olive/20">
                  {c.label}<X size={13} />
                </button>
              ))}
              <button onClick={resetFilters} className="px-2 text-[0.82rem] font-medium text-gold-deep underline-offset-4 hover:underline lg:hidden">{t('clearFilters')}</button>
            </div>
          )}
          {!ready ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>
          ) : n === 0 ? (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center rounded-card bg-white px-6 py-20 text-center shadow-soft" data-testid="empty-state">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-olive/10 text-olive-deep"><SearchX size={36} strokeWidth={1.4} /></span>
              <h2 className="mt-6 font-serif text-[1.9rem]">{t('noResultsTitle')}</h2>
              <p className="mt-2 max-w-sm text-ink-soft">{t('noResultsText')}</p>
              <button onClick={resetFilters} className="btn-primary mt-7">{t('clearFilters')}</button>
            </motion.div>
          ) : (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" data-testid="product-grid">
              <AnimatePresence mode="popLayout" initial={false}>
                {results.map((pr, i) => (
                  <motion.div key={pr.id} layout initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }} transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}>
                    <ProductCard product={pr} plain index={i} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </div>

      <Modal open={sheet} onClose={() => setSheet(false)} label={t('filters')} className="max-w-lg" align="sheet">
        <div className="sticky top-0 z-10 flex items-center justify-between bg-ivory px-6 py-4 shadow-[0_1px_0_rgb(var(--ink)/0.08)]">
          <h2 className="font-serif text-[1.6rem]">{t('filters')}</h2>
          <button onClick={() => setSheet(false)} className="icon-btn" aria-label={t('close')} data-autofocus><X size={22} /></button>
        </div>
        <div className="px-6 py-5"><FilterPanel idPrefix="m" /></div>
        <div className="sticky bottom-0 flex gap-3 bg-ivory px-6 py-4 shadow-[0_-1px_0_rgb(var(--ink)/0.08)]">
          <button onClick={resetFilters} className="btn-outline flex-1">{t('clearFilters')}</button>
          <button onClick={() => setSheet(false)} className="btn-primary flex-[1.4]" data-testid="apply-filters">{t('showResults')} ({n})</button>
        </div>
      </Modal>
    </div>
  );
}
