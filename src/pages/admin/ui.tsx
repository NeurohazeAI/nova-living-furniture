import { useId, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Link2, Trash2, Upload, X } from 'lucide-react';
import type { L } from '../../types';
import { Modal, SmartImage } from '../../components/ui';
import { useStore } from '../../store';
import { ART_PRESETS } from '../../lib/art';
import { compressImage, probeImage } from '../../lib/image';

/** Admin screens are English only (the owner's content fields are bilingual). */

export function AdminCard({ title, description, children, action, className = '' }: { title?: string; description?: string; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[18px] border border-ink/10 bg-white p-5 shadow-soft sm:p-7 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-serif text-[1.55rem] font-medium leading-tight">{title}</h2>}
            {description && <p className="mt-1 max-w-xl text-sm text-ink-soft">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, error, children, htmlFor, className = '' }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string; className?: string }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink/55">{hint}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-red-700" role="alert">{error}</p>}
    </div>
  );
}

export function TextField({ label, value, onChange, hint, error, placeholder, type = 'text', dir, required, className }: { label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string; placeholder?: string; type?: string; dir?: 'ltr' | 'rtl'; required?: boolean; className?: string }) {
  const id = useId();
  return (
    <Field label={label + (required ? ' *' : '')} htmlFor={id} hint={hint} error={error} className={className}>
      <input id={id} type={type} value={value} dir={dir} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`input ${error ? '!border-red-600' : ''}`} aria-invalid={!!error} />
    </Field>
  );
}

export function NumberField({ label, value, onChange, hint, error, placeholder }: { label: string; value: number | null; onChange: (v: number | null) => void; hint?: string; error?: string; placeholder?: string }) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} hint={hint} error={error}>
      <div className="relative">
        <span className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-sm text-ink/45">AED</span>
        <input id={id} type="number" inputMode="decimal" min={0} step="1" value={value ?? ''} placeholder={placeholder}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} className={`input ps-14 ${error ? '!border-red-600' : ''}`} aria-invalid={!!error} />
      </div>
    </Field>
  );
}

export function LocalizedField({ label, value, onChange, multiline = false, rows = 3, hint, error, required }: { label: string; value: L; onChange: (v: L) => void; multiline?: boolean; rows?: number; hint?: string; error?: string; required?: boolean }) {
  const idEn = useId();
  const idAr = useId();
  const cls = (e?: boolean) => `input ${multiline ? '!py-3' : ''} ${e ? '!border-red-600' : ''}`;
  return (
    <div>
      <p className="label">{label}{required ? ' *' : ''}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={idEn} className="mb-1 block text-[0.7rem] font-medium uppercase tracking-wider text-ink/45">English</label>
          {multiline
            ? <textarea id={idEn} rows={rows} value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} className={cls(!!error)} aria-invalid={!!error} />
            : <input id={idEn} value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} className={cls(!!error)} aria-invalid={!!error} />}
        </div>
        <div>
          <label htmlFor={idAr} className="mb-1 block text-[0.7rem] font-medium tracking-wider text-ink/45">العربية (Arabic)</label>
          {multiline
            ? <textarea id={idAr} rows={rows} dir="rtl" lang="ar" value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} className={cls()} />
            : <input id={idAr} dir="rtl" lang="ar" value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} className={cls()} />}
        </div>
      </div>
      {hint && !error && <p className="mt-1.5 text-xs text-ink/55">{hint}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-red-700" role="alert">{error}</p>}
    </div>
  );
}

export function SelectField<T extends string>({ label, value, onChange, options, hint, error }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; hint?: string; error?: string }) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} hint={hint} error={error}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={`input ${error ? '!border-red-600' : ''}`} aria-invalid={!!error}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-ink/10 bg-ivory/60 px-4 py-3.5">
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-[0.95rem] font-medium">{label}</label>
        {description && <p className="mt-0.5 text-xs text-ink/55">{description}</p>}
      </div>
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition ${checked ? 'bg-olive' : 'bg-ink/25'}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? 'start-[22px]' : 'start-0.5'}`} />
      </button>
    </div>
  );
}

export function ConfirmDialog({ open, title, body, confirmLabel, danger = false, onConfirm, onClose }: { open: boolean; title: string; body: ReactNode; confirmLabel: string; danger?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label={title} className="max-w-md" align="sheet">
      <div className="p-7">
        <h2 className="font-serif text-[1.7rem] leading-tight">{title}</h2>
        <div className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{body}</div>
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn-outline" onClick={onClose} data-autofocus>Cancel</button>
          <button className={`btn ${danger ? 'bg-red-700 text-white hover:bg-red-800' : 'bg-ink text-ivory hover:bg-ink/85'}`} onClick={() => { onConfirm(); }} data-testid="confirm-yes">{confirmLabel}</button>
        </div>
      </div>
    </Modal>
  );
}

export function TagInput({ label, value, onChange, suggestions = [], hint }: { label: string; value: string[]; onChange: (v: string[]) => void; suggestions?: string[]; hint?: string }) {
  const id = useId();
  const [text, setText] = useState('');
  const add = (raw: string) => {
    const v = raw.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setText('');
  };
  const sug = suggestions.filter((s) => !value.includes(s) && s.toLowerCase().includes(text.toLowerCase())).slice(0, 6);
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <div className="flex flex-wrap gap-2 rounded-xl border border-ink/15 bg-white p-2 focus-within:border-olive focus-within:ring-2 focus-within:ring-olive/25">
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1.5 rounded-full bg-olive/12 py-1 ps-3 pe-1 text-sm text-olive-deep">
            {v}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`Remove ${v}`} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-olive/20"><X size={13} /></button>
          </span>
        ))}
        <input id={id} value={text} onChange={(e) => { const v = e.target.value; if (v.endsWith(',')) add(v.slice(0, -1)); else setText(v); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(text); } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1)); }}
          onBlur={() => add(text)} placeholder={value.length ? '' : 'Type and press Enter'} className="min-h-[34px] min-w-[120px] flex-1 bg-transparent px-2 text-[0.95rem] focus:outline-none" />
      </div>
      {sug.length > 0 && text && (
        <div className="mt-2 flex flex-wrap gap-2">{sug.map((s) => <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-ink/15 px-3 py-1 text-xs hover:border-ink">+ {s}</button>)}</div>
      )}
    </Field>
  );
}

/** Add images from a device, a URL, or the built-in demo illustrations. Used by products, categories, hero, banners and logo. */
export function ImageAdder({ onAdd, multiple = false, label = 'Add image', allowPresets = true }: { onAdd: (images: string[]) => void; multiple?: boolean; label?: string; allowPresets?: boolean }) {
  const { toast } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const urlId = useId();
  const presetId = useId();

  const handleFiles = async (files: FileList | File[] | null) => {
    const list = Array.from(files ?? []);
    if (!list.length) return;
    setBusy(true);
    const out: string[] = [];
    for (const f of multiple ? list : list.slice(0, 1)) {
      try { out.push(await compressImage(f)); } catch (e) { toast(e instanceof Error ? e.message : 'Could not read that image.', 'error'); }
    }
    setBusy(false);
    if (out.length) onAdd(out);
    if (fileRef.current) fileRef.current.value = '';
  };
  const addUrl = async () => {
    const u = url.trim();
    if (!/^https:\/\/\S+$/i.test(u)) { toast('Enter a full image link that starts with https://', 'error'); return; }
    setBusy(true);
    const ok = await probeImage(u);
    setBusy(false);
    onAdd([u]);
    setUrl('');
    if (!ok) toast('Link added, but this preview could not load it. Some sandboxed previews block outside images; it should display on your own site.', 'info');
  };
  return (
    <div
      className={`rounded-2xl border-2 border-dashed p-4 transition ${drag ? 'border-olive bg-olive/5' : 'border-ink/15'}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); void handleFiles(e.dataTransfer.files); }}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div>
          <input ref={fileRef} type="file" accept="image/*" multiple={multiple} className="sr-only" id={`${urlId}-file`} onChange={(e) => void handleFiles(e.target.files)} />
          <label htmlFor={`${urlId}-file`} className="btn-primary btn-sm w-full cursor-pointer lg:w-auto" data-testid="upload-label"><Upload size={16} />{busy ? 'Working…' : `Upload from device`}</label>
        </div>
        <div className="flex flex-1 gap-2">
          <div className="flex-1">
            <label htmlFor={urlId} className="sr-only">Image URL</label>
            <input id={urlId} value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void addUrl(); } }} placeholder="Paste an image link (https://…)" className="input !min-h-[40px]" inputMode="url" data-testid="image-url" />
          </div>
          <button type="button" className="btn-outline btn-sm" onClick={() => void addUrl()} disabled={!url.trim() || busy}><Link2 size={15} />Add link</button>
        </div>
        {allowPresets && (
          <div className="lg:w-56">
            <label htmlFor={presetId} className="sr-only">Demo illustration</label>
            <select id={presetId} className="input !min-h-[40px]" value="" onChange={(e) => { if (e.target.value) onAdd([e.target.value]); }} data-testid="preset-select">
              <option value="">Demo illustrations…</option>
              {ART_PRESETS.map((p) => <option key={p.ref} value={p.ref}>{p.label}</option>)}
            </select>
          </div>
        )}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-ink/55"><ImagePlus size={14} />{label}. Photos are resized and compressed automatically. You can also drop files here.</p>
    </div>
  );
}

/** A single-image picker: preview + replace + remove. */
export function SingleImage({ label, value, onChange, aspect = 'aspect-[16/9]', optional = false }: { label: string; value: string; onChange: (v: string) => void; aspect?: string; optional?: boolean }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
        <div className="relative">
          {value ? <SmartImage src={value} alt={label} className={`${aspect} rounded-xl border border-ink/10`} /> : <div className={`${aspect} flex items-center justify-center rounded-xl border border-dashed border-ink/20 text-sm text-ink/45`}>No image</div>}
        </div>
        <div className="space-y-3">
          <ImageAdder onAdd={(imgs) => onChange(imgs[0])} label="Choosing a new image replaces the current one" />
          {value && optional && <button type="button" className="btn-ghost text-red-700" onClick={() => onChange('')}><Trash2 size={15} />Remove image</button>}
        </div>
      </div>
    </div>
  );
}

export function MoveButtons({ index, count, onMove, label }: { index: number; count: number; onMove: (delta: -1 | 1) => void; label: string }) {
  return (
    <div className="flex">
      <button type="button" className="icon-btn !h-10 !w-10" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${label} up`}><ArrowUp size={16} className={index === 0 ? 'opacity-30' : ''} /></button>
      <button type="button" className="icon-btn !h-10 !w-10" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Move ${label} down`}><ArrowDown size={16} className={index === count - 1 ? 'opacity-30' : ''} /></button>
    </div>
  );
}

export const moveItem = <T,>(arr: T[], i: number, delta: -1 | 1): T[] => {
  const j = i + delta;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};
