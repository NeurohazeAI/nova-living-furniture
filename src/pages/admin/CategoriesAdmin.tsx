import { useState } from 'react';
import { Pencil, Plus, Trash2, Lock } from 'lucide-react';
import type { Category } from '../../types';
import { useStore } from '../../store';
import { Modal, SmartImage } from '../../components/ui';
import { ConfirmDialog, LocalizedField, MoveButtons, SingleImage } from './ui';
import { newId, slugify } from '../../lib/format';

function CategoryForm({ initial, onClose }: { initial: Category | null; onClose: () => void }) {
  const { saveCategory, categories } = useStore();
  const [draft, setDraft] = useState<Category>(() => initial ?? { id: newId('cat'), slug: '', name: { en: '', ar: '' }, image: 'art:scene/showroom', order: categories.length });
  const [err, setErr] = useState('');
  const save = async () => {
    if (!draft.name.en.trim()) { setErr('Enter an English category name.'); return; }
    if (categories.some((c) => c.id !== draft.id && c.name.en.trim().toLowerCase() === draft.name.en.trim().toLowerCase())) { setErr('A category with this name already exists.'); return; }
    const res = await saveCategory({ ...draft, slug: draft.slug || slugify(draft.name.en) });
    if (res.ok) onClose(); else setErr(res.error);
  };
  return (
    <div className="space-y-6 p-6 sm:p-8">
      <h2 className="font-serif text-[1.8rem] leading-tight">{initial ? 'Edit category' : 'Add category'}</h2>
      <LocalizedField label="Category name" required value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} error={err && !draft.name.en.trim() ? err : undefined} />
      <SingleImage label="Category image" value={draft.image} onChange={(v) => setDraft({ ...draft, image: v })} aspect="aspect-[4/5]" />
      {err && draft.name.en.trim() && <p className="text-sm font-medium text-red-700" role="alert">{err}</p>}
      <div className="flex justify-end gap-3 border-t border-ink/10 pt-5">
        <button className="btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={() => void save()} data-testid="save-category">{initial ? 'Save category' : 'Add category'}</button>
      </div>
    </div>
  );
}

export default function CategoriesAdmin() {
  const { categories, products, moveCategory, deleteCategory } = useStore();
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  const [del, setDel] = useState<Category | null>(null);
  const count = (id: string) => products.filter((p) => p.categoryId === id).length;
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="font-serif text-[2.2rem] leading-none">Categories</h1><p className="mt-1.5 text-sm text-ink/55">Order here is the order on the home page and in the shop filter.</p></div>
        <button className="btn-primary" onClick={() => setEditing('new')} data-testid="add-category"><Plus size={18} />Add category</button>
      </div>
      <ul className="space-y-3">
        {categories.map((c, i) => {
          const n = count(c.id);
          return (
            <li key={c.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-ink/10 bg-white p-3 shadow-soft sm:flex-nowrap sm:p-4" data-testid="category-row">
              <SmartImage src={c.image} alt="" className="h-20 w-16 shrink-0 rounded-xl sm:h-24 sm:w-20" />
              <div className="min-w-0 flex-1 basis-40">
                <p className="font-serif text-[1.3rem] leading-tight">{c.name.en}</p>
                <p className="text-sm text-ink/55" dir="rtl" lang="ar">{c.name.ar || '—'}</p>
                <p className="mt-1 text-xs text-ink/50">{n} product{n === 1 ? '' : 's'}</p>
              </div>
              <div className="ms-auto flex items-center">
                <MoveButtons index={i} count={categories.length} onMove={(d) => void moveCategory(c.id, d)} label={c.name.en} />
                <button className="icon-btn" onClick={() => setEditing(c)} aria-label={`Edit ${c.name.en}`} data-testid="edit-category"><Pencil size={17} /></button>
                {n > 0
                  ? <button className="icon-btn text-ink/35" onClick={() => void deleteCategory(c.id)} aria-label={`${c.name.en} cannot be deleted: it contains ${n} products`} title={`Contains ${n} products. Move or delete them first.`} data-testid="delete-category-locked"><Lock size={17} /></button>
                  : <button className="icon-btn text-red-700" onClick={() => setDel(c)} aria-label={`Delete ${c.name.en}`} data-testid="delete-category"><Trash2 size={17} /></button>}
              </div>
            </li>
          );
        })}
      </ul>
      <Modal open={editing !== null} onClose={() => setEditing(null)} label="Category form" className="max-w-2xl" align="sheet">
        {editing !== null && <CategoryForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      </Modal>
      <ConfirmDialog open={!!del} title="Delete this category?" body={<>“{del?.name.en}” has no products and will be removed from the website.</>} confirmLabel="Delete category" danger
        onConfirm={async () => { if (del) await deleteCategory(del.id); setDel(null); }} onClose={() => setDel(null)} />
    </div>
  );
}
