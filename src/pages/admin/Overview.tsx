import { AlertCircle, Boxes, CheckCircle2, EyeOff, FolderTree, Package, PackageX, Plus, Settings2, Sparkles, Star } from 'lucide-react';
import { useStore } from '../../store';
import type { Section } from './AdminApp';

/** Every number here is calculated from the catalogue. There is no sales or revenue data. */
export default function Overview({ go, onAdd }: { go: (s: Section) => void; onAdd: () => void }) {
  const { products, categories } = useStore();
  const inStock = products.filter((p) => p.stock === 'in_stock' || p.stock === 'low_stock').length;
  const out = products.filter((p) => p.stock === 'out_of_stock').length;
  const featured = products.filter((p) => p.featured).length;
  const hidden = products.filter((p) => !p.published).length;
  const tiles = [
    { label: 'Total products', value: products.length, icon: Package, tone: 'bg-olive/12 text-olive-deep', id: 'total' },
    { label: 'Total categories', value: categories.length, icon: FolderTree, tone: 'bg-gold/20 text-gold-deep', id: 'categories' },
    { label: 'Featured products', value: featured, icon: Star, tone: 'bg-gold/20 text-gold-deep', id: 'featured' },
    { label: 'In stock', value: inStock, icon: Boxes, tone: 'bg-olive/12 text-olive-deep', id: 'instock' },
    { label: 'Out of stock', value: out, icon: PackageX, tone: 'bg-ink/10 text-ink/70', id: 'outstock' },
  ];
  const attention = [
    ...products.filter((p) => p.stock === 'out_of_stock').map((p) => ({ id: p.id, text: `${p.name.en} is out of stock`, icon: PackageX })),
    ...products.filter((p) => !p.published).map((p) => ({ id: p.id + 'h', text: `${p.name.en} is hidden from the website`, icon: EyeOff })),
    ...products.filter((p) => p.images.length === 0).map((p) => ({ id: p.id + 'i', text: `${p.name.en} has no images`, icon: AlertCircle })),
    ...products.filter((p) => !p.name.ar.trim()).map((p) => ({ id: p.id + 'a', text: `${p.name.en} has no Arabic name`, icon: AlertCircle })),
  ].slice(0, 8);
  const max = Math.max(1, ...categories.map((c) => products.filter((p) => p.categoryId === c.id).length));
  return (
    <div className="space-y-8">
      <div><h1 className="font-serif text-[2.2rem] leading-none">Overview</h1><p className="mt-1.5 text-sm text-ink/55">Live counts from your catalogue.</p></div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {tiles.map((t) => (
          <div key={t.id} className="rounded-[18px] border border-ink/10 bg-white p-4 shadow-soft sm:p-5" data-testid={`stat-${t.id}`}>
            <span className={`flex h-10 w-10 items-center justify-center rounded-full ${t.tone}`}><t.icon size={19} /></span>
            <p className="mt-4 font-serif text-[2.6rem] leading-none" data-testid="stat-value">{t.value}</p>
            <p className="mt-1.5 text-sm text-ink/60">{t.label}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-[18px] border border-ink/10 bg-white p-5 shadow-soft sm:p-7">
          <h2 className="font-serif text-[1.5rem]">Products by category</h2>
          <ul className="mt-5 space-y-3.5">
            {categories.map((c) => { const n = products.filter((p) => p.categoryId === c.id).length; return (
              <li key={c.id}><div className="flex justify-between text-sm"><span>{c.name.en}</span><span className="font-medium">{n}</span></div><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink/8"><div className="h-full rounded-full bg-olive" style={{ width: `${(n / max) * 100}%` }} /></div></li>
            ); })}
          </ul>
          {hidden > 0 && <p className="mt-5 text-sm text-ink/55">{hidden} product{hidden === 1 ? ' is' : 's are'} hidden from customers.</p>}
        </section>
        <div className="space-y-6">
          <section className="rounded-[18px] border border-ink/10 bg-white p-5 shadow-soft sm:p-7">
            <h2 className="font-serif text-[1.5rem]">Quick actions</h2>
            <div className="mt-4 grid gap-3">
              <button className="btn-primary justify-start" onClick={onAdd}><Plus size={18} />Add a product</button>
              <button className="btn-outline justify-start" onClick={() => go('settings')}><Settings2 size={18} />Update contact details</button>
              <button className="btn-outline justify-start" onClick={() => go('products')}><Sparkles size={18} />Manage featured and new arrivals</button>
            </div>
          </section>
          <section className="rounded-[18px] border border-ink/10 bg-white p-5 shadow-soft sm:p-7">
            <h2 className="font-serif text-[1.5rem]">Needs attention</h2>
            {attention.length === 0 ? <p className="mt-3 flex items-center gap-2 text-sm text-olive-deep"><CheckCircle2 size={17} />Nothing needs attention.</p> : (
              <ul className="mt-4 space-y-2.5 text-sm">{attention.map((a) => <li key={a.id} className="flex items-start gap-2.5 text-ink-soft"><a.icon size={16} className="mt-0.5 shrink-0 text-gold-deep" />{a.text}</li>)}</ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
