import { useMemo, useState } from 'react';
import { Copy, Eye, EyeOff, Pencil, Plus, Search, Sparkles, Star, Trash2, ExternalLink } from 'lucide-react';
import type { Product, StockStatus } from '../../types';
import { useStore } from '../../store';
import { SmartImage, StockBadge } from '../../components/ui';
import { ConfirmDialog } from './ui';
import { effectivePrice, formatNumber } from '../../lib/format';
import { matchesQuery } from '../../lib/catalog';

type StatusFilter = 'all' | 'published' | 'hidden' | 'featured' | 'new' | StockStatus;

export default function ProductsAdmin({ onEdit }: { onEdit: (id: string | 'new') => void }) {
  const { products, categories, patchProduct, deleteProduct, duplicateProduct } = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [del, setDel] = useState<Product | null>(null);

  const list = useMemo(() => products.filter((p) => {
    if (cat && p.categoryId !== cat) return false;
    if (!matchesQuery(p, q, categories)) return false;
    switch (status) {
      case 'published': return p.published;
      case 'hidden': return !p.published;
      case 'featured': return p.featured;
      case 'new': return p.isNew;
      case 'in_stock': case 'low_stock': case 'out_of_stock': return p.stock === status;
      default: return true;
    }
  }), [products, q, cat, status, categories]);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name.en ?? 'Uncategorised';

  const Toggles = ({ p }: { p: Product }) => (
    <div className="flex gap-1">
      <button className={`icon-btn !h-10 !w-10 ${p.featured ? '!bg-gold/20 text-gold-deep' : 'text-ink/40'}`} onClick={() => void patchProduct(p.id, { featured: !p.featured })} aria-pressed={p.featured} aria-label={`${p.featured ? 'Remove from' : 'Mark as'} featured: ${p.name.en}`} title="Featured" data-testid="toggle-featured"><Star size={17} className={p.featured ? 'fill-current' : ''} /></button>
      <button className={`icon-btn !h-10 !w-10 ${p.isNew ? '!bg-olive/15 text-olive-deep' : 'text-ink/40'}`} onClick={() => void patchProduct(p.id, { isNew: !p.isNew })} aria-pressed={p.isNew} aria-label={`${p.isNew ? 'Remove' : 'Mark as'} new arrival: ${p.name.en}`} title="New arrival" data-testid="toggle-new"><Sparkles size={17} /></button>
      <button className={`icon-btn !h-10 !w-10 ${p.published ? 'text-olive-deep' : 'text-ink/40'}`} onClick={() => void patchProduct(p.id, { published: !p.published })} aria-pressed={p.published} aria-label={`${p.published ? 'Hide' : 'Publish'} ${p.name.en}`} title={p.published ? 'Published (click to hide)' : 'Hidden (click to publish)'} data-testid="toggle-published">{p.published ? <Eye size={17} /> : <EyeOff size={17} />}</button>
    </div>
  );
  const StockSelect = ({ p }: { p: Product }) => (
    <select value={p.stock} onChange={(e) => void patchProduct(p.id, { stock: e.target.value as StockStatus })} className="input !min-h-[40px] !py-0 text-sm" aria-label={`Stock status for ${p.name.en}`} data-testid="stock-select">
      <option value="in_stock">In stock</option><option value="low_stock">Low stock</option><option value="out_of_stock">Out of stock</option>
    </select>
  );
  const Actions = ({ p }: { p: Product }) => (
    <div className="flex">
      <button className="icon-btn !h-10 !w-10" onClick={() => onEdit(p.id)} aria-label={`Edit ${p.name.en}`} title="Edit" data-testid="edit-product"><Pencil size={17} /></button>
      <button className="icon-btn !h-10 !w-10" onClick={async () => { const r = await duplicateProduct(p.id); if (r.ok && r.id) onEdit(r.id); }} aria-label={`Duplicate ${p.name.en}`} title="Duplicate" data-testid="duplicate-product"><Copy size={17} /></button>
      <a className="icon-btn !h-10 !w-10" href={`#product-${p.slug}`} aria-label={`View ${p.name.en} on the site`} title="View on site"><ExternalLink size={17} /></a>
      <button className="icon-btn !h-10 !w-10 text-red-700" onClick={() => setDel(p)} aria-label={`Delete ${p.name.en}`} title="Delete" data-testid="delete-product"><Trash2 size={17} /></button>
    </div>
  );
  const Price = ({ p }: { p: Product }) => {
    if (p.priceOnRequest) return <span className="text-sm text-gold-deep">Contact for Price</span>;
    const e = effectivePrice(p);
    return <span className="text-sm"><bdi className="font-medium">AED {formatNumber(e.current)}</bdi>{e.onSale && <bdi className="ms-2 text-ink/45 line-through">{formatNumber(e.regular)}</bdi>}</span>;
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="font-serif text-[2.2rem] leading-none">Products</h1><p className="mt-1.5 text-sm text-ink/55">{list.length} of {products.length} shown</p></div>
        <button className="btn-primary" onClick={() => onEdit('new')} data-testid="add-product"><Plus size={18} />Add product</button>
      </div>
      <div className="mb-5 grid gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:grid-cols-[1fr_200px_200px]">
        <div className="relative">
          <label htmlFor="adm-search" className="sr-only">Search products</label>
          <Search size={17} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink/45" />
          <input id="adm-search" className="input ps-11" placeholder="Search by name, SKU, material…" value={q} onChange={(e) => setQ(e.target.value)} data-testid="admin-search" />
        </div>
        <div><label htmlFor="adm-cat" className="sr-only">Category</label><select id="adm-cat" className="input" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name.en}</option>)}</select></div>
        <div><label htmlFor="adm-status" className="sr-only">Status</label>
          <select id="adm-status" className="input" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} data-testid="admin-status">
            <option value="all">All statuses</option><option value="published">Published</option><option value="hidden">Hidden</option><option value="featured">Featured</option><option value="new">New arrivals</option><option value="in_stock">In stock</option><option value="low_stock">Low stock</option><option value="out_of_stock">Out of stock</option>
          </select></div>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white px-6 py-16 text-center text-ink-soft">No products match. <button className="font-medium text-gold-deep underline" onClick={() => { setQ(''); setCat(''); setStatus('all'); }}>Clear filters</button></div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-soft lg:block">
            <table className="w-full text-start">
              <thead className="bg-ivory-deep/60 text-[0.72rem] uppercase tracking-wider text-ink/55"><tr>
                <th className="px-4 py-3 text-start font-medium">Product</th><th className="px-3 py-3 text-start font-medium">Category</th><th className="px-3 py-3 text-start font-medium">Price</th><th className="px-3 py-3 text-start font-medium">Stock</th><th className="px-3 py-3 text-start font-medium">Flags</th><th className="px-3 py-3 text-end font-medium">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-ink/8">
                {list.map((p) => (
                  <tr key={p.id} className={p.published ? '' : 'bg-ink/[0.03]'} data-testid="admin-row" data-sku={p.sku}>
                    <td className="px-4 py-3"><div className="flex items-center gap-3"><SmartImage src={p.images[0] ?? ''} alt="" className="h-14 w-[72px] shrink-0 rounded-lg" /><div className="min-w-0"><p className="truncate font-medium">{p.name.en}{!p.published && <span className="ms-2 rounded-full bg-ink/10 px-2 py-0.5 text-[0.65rem] font-medium">Hidden</span>}</p><p className="text-xs text-ink/50"><bdi>{p.sku}</bdi></p></div></div></td>
                    <td className="px-3 py-3 text-sm text-ink-soft">{catName(p.categoryId)}</td>
                    <td className="px-3 py-3"><Price p={p} /></td>
                    <td className="w-[160px] px-3 py-3"><StockSelect p={p} /></td>
                    <td className="px-3 py-3"><Toggles p={p} /></td>
                    <td className="px-3 py-3"><div className="flex justify-end"><Actions p={p} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-4 lg:hidden">
            {list.map((p) => (
              <li key={p.id} className={`rounded-2xl border border-ink/10 bg-white p-4 shadow-soft ${p.published ? '' : 'opacity-85'}`} data-testid="admin-row" data-sku={p.sku}>
                <div className="flex gap-3">
                  <SmartImage src={p.images[0] ?? ''} alt="" className="h-20 w-24 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-[1.2rem] leading-tight">{p.name.en}</p>
                    <p className="mt-0.5 text-xs text-ink/50"><bdi>{p.sku}</bdi> · {catName(p.categoryId)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2"><Price p={p} /><StockBadge status={p.stock} small />{!p.published && <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[0.65rem] font-medium">Hidden</span>}</div>
                  </div>
                </div>
                <div className="mt-3"><StockSelect p={p} /></div>
                <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-3"><Toggles p={p} /><Actions p={p} /></div>
              </li>
            ))}
          </ul>
        </>
      )}
      <ConfirmDialog open={!!del} title="Delete this product?" body={<>“{del?.name.en}” will be removed from the website and from every wishlist. This cannot be undone, but you can restore it from a backup.</>} confirmLabel="Delete product" danger
        onConfirm={async () => { if (del) await deleteProduct(del.id); setDel(null); }} onClose={() => setDel(null)} />
    </div>
  );
}
