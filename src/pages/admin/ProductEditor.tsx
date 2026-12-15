import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Plus, RefreshCw, Star, Trash2, ExternalLink } from 'lucide-react';
import type { Colour, Product, StockStatus } from '../../types';
import { useStore } from '../../store';
import { SmartImage } from '../../components/ui';
import { AdminCard, ConfirmDialog, Field, ImageAdder, LocalizedField, MoveButtons, NumberField, SelectField, TagInput, TextField, Toggle, moveItem } from './ui';
import { compressImage } from '../../lib/image';
import { allMaterials } from '../../lib/catalog';
import { newId, slugify } from '../../lib/format';

const blankProduct = (categoryId: string): Product => ({
  id: newId('prod'), slug: '', sku: '', name: { en: '', ar: '' }, categoryId, price: 0, salePrice: null, priceOnRequest: false,
  shortDescription: { en: '', ar: '' }, description: { en: '', ar: '' }, dimensions: '', materials: [], colours: [], stock: 'in_stock',
  delivery: { en: '', ar: '' }, care: { en: '', ar: '' }, customizable: false, featured: false, isNew: true, published: true, images: [], createdAt: Date.now(),
});

function ImageManager({ images, onChange }: { images: string[]; onChange: (v: string[]) => void }) {
  const { toast, backend } = useStore();
  const replaceRef = useRef<HTMLInputElement>(null);
  const [replaceIdx, setReplaceIdx] = useState<number | null>(null);
  const approxKb = Math.round(images.filter((i) => i.startsWith('data:image/jpeg')).reduce((n, i) => n + i.length, 0) / 1024);
  const doReplace = async (file: File | undefined) => {
    if (!file || replaceIdx === null) return;
    try {
      const data = await compressImage(file);
      onChange(images.map((x, i) => (i === replaceIdx ? data : x)));
    } catch (e) { toast(e instanceof Error ? e.message : 'Could not read that image.', 'error'); }
    setReplaceIdx(null);
    if (replaceRef.current) replaceRef.current.value = '';
  };
  return (
    <div className="space-y-5">
      <input ref={replaceRef} type="file" accept="image/*" className="sr-only" aria-label="Replace image file" onChange={(e) => void doReplace(e.target.files?.[0])} data-testid="replace-input" />
      {images.length === 0 ? (
        <p className="rounded-xl bg-gold/10 px-4 py-3 text-sm text-gold-deep">Add at least one image. The first image is the primary image customers see first.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4" data-testid="image-list">
          {images.map((im, i) => (
            <li key={`${i}-${im.slice(-24)}`} className="overflow-hidden rounded-2xl border border-ink/10 bg-ivory/50" data-testid="image-tile">
              <div className="relative">
                <SmartImage src={im} alt={`Product image ${i + 1}`} className="aspect-[4/3]" />
                {i === 0 && <span className="absolute start-2 top-2 flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[0.68rem] font-medium text-ivory"><Star size={11} className="fill-gold text-gold" />Primary</span>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 p-2">
                <MoveButtons index={i} count={images.length} onMove={(d) => onChange(moveItem(images, i, d))} label={`image ${i + 1}`} />
                <div className="flex">
                  {i !== 0 && <button type="button" className="icon-btn !h-10 !w-10" onClick={() => onChange([images[i], ...images.filter((_, k) => k !== i)])} aria-label={`Make image ${i + 1} primary`} title="Make primary"><Star size={16} /></button>}
                  <button type="button" className="icon-btn !h-10 !w-10" onClick={() => { setReplaceIdx(i); replaceRef.current?.click(); }} aria-label={`Replace image ${i + 1}`} title="Replace image" data-testid="replace-btn"><RefreshCw size={16} /></button>
                  <button type="button" className="icon-btn !h-10 !w-10 text-red-700" onClick={() => onChange(images.filter((_, k) => k !== i))} aria-label={`Remove image ${i + 1}`} title="Remove image" data-testid="remove-image"><Trash2 size={16} /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ImageAdder multiple onAdd={(imgs) => onChange([...images, ...imgs])} label="New images appear above and are saved with the product" />
      {approxKb > 0 && backend === 'local' && <p className="text-xs text-ink/55">Uploaded photos in this product use about {approxKb} KB of the browser's roughly 5 MB demo storage. A real database removes this limit.</p>}
    </div>
  );
}

export default function ProductEditor({ productId, onClose }: { productId: string | 'new'; onClose: () => void }) {
  const { products, categories, saveProduct, toast } = useStore();
  const existing = productId === 'new' ? undefined : products.find((p) => p.id === productId);
  const [draft, setDraft] = useState<Product>(() => (existing ? JSON.parse(JSON.stringify(existing)) : blankProduct(categories[0]?.id ?? '')));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const initial = useRef(JSON.stringify(draft));
  const dirty = JSON.stringify(draft) !== initial.current;
  const isNew = !existing;
  const upd = <K extends keyof Product>(k: K, v: Product[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const materialSuggestions = useMemo(() => allMaterials(products), [products]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!draft.name.en.trim()) e.name = 'Enter an English product name.';
    if (!draft.sku.trim()) e.sku = 'Enter a SKU.';
    else if (products.some((p) => p.id !== draft.id && p.sku.trim().toLowerCase() === draft.sku.trim().toLowerCase())) e.sku = 'Another product already uses this SKU.';
    if (!draft.categoryId) e.categoryId = 'Choose a category.';
    if (!(draft.price >= 0) || Number.isNaN(draft.price)) e.price = 'Enter a price of 0 or more.';
    if (draft.salePrice !== null && (draft.salePrice < 0 || draft.salePrice >= draft.price)) e.salePrice = 'The sale price must be lower than the regular price. Leave it empty if there is no discount.';
    if (draft.images.length === 0) e.images = 'Add at least one image.';
    draft.colours.forEach((c, i) => { if (!c.name.trim()) e[`colour-${i}`] = 'Name each colour.'; });
    return e;
  };

  const save = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      toast('Please fix the highlighted fields.', 'error');
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], [data-error]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    let slug = slugify(draft.slug.trim() || draft.name.en);
    const taken = (s: string) => products.some((p) => p.id !== draft.id && p.slug === s);
    if (taken(slug)) { let n = 2; while (taken(`${slug}-${n}`)) n++; slug = `${slug}-${n}`; }
    setSaving(true);
    const res = await saveProduct({ ...draft, slug, sku: draft.sku.trim(), salePrice: draft.salePrice && draft.salePrice > 0 ? draft.salePrice : null });
    setSaving(false);
    if (res.ok) { initial.current = JSON.stringify(draft); onClose(); }
    else setErrors({ save: res.error });
  };

  const setColour = (i: number, patch: Partial<Colour>) => upd('colours', draft.colours.map((c, k) => (k === i ? { ...c, ...patch } : c)));
  const stockOptions: { value: StockStatus; label: string }[] = [
    { value: 'in_stock', label: 'In stock' }, { value: 'low_stock', label: 'Low stock' }, { value: 'out_of_stock', label: 'Out of stock' },
  ];

  return (
    <div className="pb-28">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button className="icon-btn border border-ink/15" onClick={() => (dirty ? setConfirmLeave(true) : onClose())} aria-label="Back to products"><ArrowLeft size={20} /></button>
          <div>
            <h1 className="font-serif text-[2rem] leading-none">{isNew ? 'Add product' : 'Edit product'}</h1>
            <p className="mt-1 text-sm text-ink/55">{isNew ? 'New products are published as soon as you save, unless you switch Published off.' : draft.sku}</p>
          </div>
        </div>
        {!isNew && <a className="btn-outline btn-sm" href={`#product-${existing!.slug}`}><ExternalLink size={15} />Preview on site</a>}
      </div>

      {Object.keys(errors).length > 0 && (
        <div className="mb-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800" role="alert" data-error>
          <p className="font-medium">{errors.save ? 'Could not save.' : 'Check these fields:'}</p>
          <ul className="mt-1 list-disc ps-5">{Object.values(errors).map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <AdminCard title="Basics">
            <div className="space-y-5">
              <LocalizedField label="Product name" required value={draft.name} onChange={(v) => upd('name', v)} error={errors.name} />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="SKU" required value={draft.sku} onChange={(v) => upd('sku', v)} error={errors.sku} placeholder="NV-015" dir="ltr" />
                <SelectField label="Category" value={draft.categoryId} onChange={(v) => upd('categoryId', v)} options={categories.map((c) => ({ value: c.id, label: c.name.en }))} error={errors.categoryId} />
              </div>
              <TextField label="Page address (slug)" value={draft.slug} onChange={(v) => upd('slug', v)} hint="Optional. Created from the name when empty. Used in the product link." placeholder={slugify(draft.name.en) || 'milano-luxury-sofa'} dir="ltr" />
            </div>
          </AdminCard>

          <AdminCard title="Pricing" description="All prices are in AED.">
            <div className="grid gap-5 sm:grid-cols-2">
              <NumberField label="Regular price" value={draft.price} onChange={(v) => upd('price', v ?? 0)} error={errors.price} />
              <NumberField label="Sale price (optional)" value={draft.salePrice} onChange={(v) => upd('salePrice', v)} error={errors.salePrice} hint="Shown as the current price with the regular price struck through." />
            </div>
            <div className="mt-5"><Toggle checked={draft.priceOnRequest} onChange={(v) => upd('priceOnRequest', v)} label="Hide price: show “Contact for Price”" description="Customers see Contact for Price instead of the amount. The WhatsApp message then asks for the price." /></div>
          </AdminCard>

          <AdminCard title="Descriptions">
            <div className="space-y-5">
              <LocalizedField label="Short description" value={draft.shortDescription} onChange={(v) => upd('shortDescription', v)} multiline rows={2} hint="One or two sentences shown on cards and in search." />
              <LocalizedField label="Detailed description" value={draft.description} onChange={(v) => upd('description', v)} multiline rows={5} />
            </div>
          </AdminCard>

          <AdminCard title="Specifications">
            <div className="space-y-5">
              <TextField label="Dimensions" value={draft.dimensions} onChange={(v) => upd('dimensions', v)} placeholder="220 W × 95 D × 85 H cm" hint="Free text, so you can list several parts." />
              <TagInput label="Materials" value={draft.materials} onChange={(v) => upd('materials', v)} suggestions={materialSuggestions} hint="Used by the Material filter in the shop. Press Enter after each material." />
              <div>
                <p className="label">Available colours</p>
                <div className="space-y-3">
                  {draft.colours.map((c, i) => (
                    <div key={i} className="flex items-center gap-3" data-error={errors[`colour-${i}`] ? true : undefined}>
                      <label className="sr-only" htmlFor={`col-hex-${i}`}>Colour {i + 1} swatch</label>
                      <input id={`col-hex-${i}`} type="color" value={c.hex} onChange={(e) => setColour(i, { hex: e.target.value.toUpperCase() })} className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-ink/15 bg-white p-1" />
                      <label className="sr-only" htmlFor={`col-name-${i}`}>Colour {i + 1} name</label>
                      <input id={`col-name-${i}`} className="input" value={c.name} placeholder="Colour name, e.g. Sage" onChange={(e) => setColour(i, { name: e.target.value })} aria-invalid={!!errors[`colour-${i}`]} />
                      <button type="button" className="icon-btn text-red-700" onClick={() => upd('colours', draft.colours.filter((_, k) => k !== i))} aria-label={`Remove colour ${i + 1}`}><Trash2 size={17} /></button>
                    </div>
                  ))}
                  <button type="button" className="btn-outline btn-sm" onClick={() => upd('colours', [...draft.colours, { name: '', hex: '#D6C9B0' }])}><Plus size={15} />Add colour</button>
                </div>
              </div>
              <LocalizedField label="Care instructions" value={draft.care} onChange={(v) => upd('care', v)} multiline rows={2} />
              <LocalizedField label="Delivery information" value={draft.delivery} onChange={(v) => upd('delivery', v)} multiline rows={2} hint="Shown on the product page. Edit to match your real delivery terms." />
              <Toggle checked={draft.customizable} onChange={(v) => upd('customizable', v)} label="Customisation available" description="Shows that sizes, fabrics or finishes can be requested." />
            </div>
          </AdminCard>

          <AdminCard title="Images" description="Upload from your device or paste links. The first image is the primary image.">
            <div data-error={errors.images ? true : undefined}>
              <ImageManager images={draft.images} onChange={(v) => upd('images', v)} />
              {errors.images && <p className="mt-3 text-sm font-medium text-red-700" role="alert">{errors.images}</p>}
            </div>
          </AdminCard>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <AdminCard title="Availability">
            <div className="space-y-4">
              <SelectField label="Stock status" value={draft.stock} onChange={(v) => upd('stock', v)} options={stockOptions} />
              <Toggle checked={draft.published} onChange={(v) => upd('published', v)} label="Published" description="Turn off to hide this product from the website." />
              <Toggle checked={draft.featured} onChange={(v) => upd('featured', v)} label="Featured" description="Shown in Featured Pieces on the home page." />
              <Toggle checked={draft.isNew} onChange={(v) => upd('isNew', v)} label="New arrival" description="Shown in New Arrivals with a New badge." />
            </div>
          </AdminCard>
          <AdminCard title="Preview">
            <div className="overflow-hidden rounded-2xl border border-ink/10">
              <SmartImage src={draft.images[0] ?? ''} alt="Primary image preview" className="aspect-[4/3.4]" />
              <div className="space-y-1 p-4">
                <p className="font-serif text-xl">{draft.name.en || 'Product name'}</p>
                <p className="text-sm text-ink/60">{draft.priceOnRequest ? 'Contact for Price' : draft.salePrice && draft.salePrice < draft.price ? `AED ${draft.salePrice} (was ${draft.price})` : `AED ${draft.price}`}</p>
              </div>
            </div>
          </AdminCard>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-[72px] z-30 border-t border-ink/10 bg-ivory/95 backdrop-blur md:bottom-0 md:start-[264px]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <p className="hidden text-sm text-ink/60 sm:block">{dirty ? 'You have unsaved changes.' : 'No changes yet.'}</p>
          <div className="ms-auto flex gap-3">
            <button className="btn-outline btn-sm" onClick={() => (dirty ? setConfirmLeave(true) : onClose())}>Cancel</button>
            <button className="btn-primary btn-sm" onClick={() => void save()} disabled={saving} data-testid="save-product">{saving ? 'Saving…' : isNew ? 'Add product' : 'Save changes'}</button>
          </div>
        </div>
      </div>
      <ConfirmDialog open={confirmLeave} title="Discard your changes?" body="The changes you made to this product have not been saved." confirmLabel="Discard changes" danger onConfirm={onClose} onClose={() => setConfirmLeave(false)} />
    </div>
  );
}
