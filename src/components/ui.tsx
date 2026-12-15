import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImageOff, X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import type { Product, StockStatus } from '../types';
import { useStore } from '../store';
import { resolveSrc } from '../lib/image';
import { effectivePrice, formatNumber, priceHidden } from '../lib/format';

/* ---------- scroll-in reveal ---------- */
export function Reveal({ children, delay = 0, className = '', y = 22, as = 'div' }: { children: ReactNode; delay?: number; className?: string; y?: number; as?: 'div' | 'li' | 'section' }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  );
}

/* ---------- image with skeleton and fallback ---------- */
export function SmartImage({ src, alt, className = '', imgClassName = '', eager = false, label }: { src: string; alt: string; className?: string; imgClassName?: string; eager?: boolean; label?: string }) {
  const { t } = useStore();
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const ref = useRef<HTMLImageElement>(null);
  const resolved = src ? resolveSrc(src) : '';
  useEffect(() => {
    setState(resolved ? 'loading' : 'error');
  }, [resolved]);
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) setState('ok');
  }, [resolved]);
  return (
    <div className={`relative overflow-hidden bg-ivory-deep ${className}`}>
      {state === 'loading' && <div className="skeleton absolute inset-0" aria-hidden="true" />}
      {state === 'error' ? (
        <div role="img" aria-label={alt} className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-ivory-deep to-ivory p-4 text-center text-ink/45">
          <ImageOff size={28} strokeWidth={1.4} />
          <span className="text-xs">{label || t('imageUnavailable')}</span>
        </div>
      ) : (
        <img
          ref={ref}
          src={resolved}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
          className={`h-full w-full object-cover transition-opacity duration-500 ${state === 'ok' ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
          draggable={false}
        />
      )}
    </div>
  );
}

/* ---------- badges and price ---------- */
export function StockBadge({ status, small = false }: { status: StockStatus; small?: boolean }) {
  const { t } = useStore();
  const map = {
    in_stock: { c: 'bg-olive/12 text-olive-deep', d: 'bg-olive', k: 'inStock' as const },
    low_stock: { c: 'bg-gold/20 text-gold-deep', d: 'bg-gold-deep', k: 'lowStock' as const },
    out_of_stock: { c: 'bg-ink/8 text-ink/60', d: 'bg-ink/40', k: 'outOfStock' as const },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${small ? 'px-2.5 py-1 text-[0.7rem]' : 'px-3 py-1.5 text-xs'} font-medium ${map.c}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${map.d}`} />
      {t(map.k)}
    </span>
  );
}

export function PriceTag({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const { settings, t } = useStore();
  if (priceHidden(product, settings)) {
    return <span className={`font-medium text-gold-deep ${size === 'lg' ? 'text-lg' : 'text-[0.95rem]'}`}>{t('contactForPrice')}</span>;
  }
  const { onSale, current, regular } = effectivePrice(product);
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
      <bdi className={`font-serif font-semibold text-ink ${size === 'lg' ? 'text-[2rem]' : 'text-[1.25rem]'}`}>AED {formatNumber(current)}</bdi>
      {onSale && <bdi className={`text-ink/45 line-through ${size === 'lg' ? 'text-base' : 'text-sm'}`}>AED {formatNumber(regular)}</bdi>}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, sub, action, align = 'start' }: { eyebrow?: string; title: string; sub?: string; action?: ReactNode; align?: 'start' | 'center' }) {
  return (
    <div className={`mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${align === 'center' ? 'items-center text-center sm:flex-col sm:items-center' : ''}`}>
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="h-display text-[2.1rem] sm:text-[2.7rem]">{title}</h2>
        {sub && <p className="mt-3 text-[1rem] leading-relaxed text-ink-soft">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function DemoTag({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-gold-deep/30 bg-gold/10 px-3 py-1 text-[0.7rem] font-medium text-gold-deep">{children}</span>;
}

/* ---------- modal ---------- */
export function useDialogA11y(open: boolean, onClose: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  const last = useRef<Element | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    last.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); }
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const raf = requestAnimationFrame(() => {
      const target = panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current;
      target?.focus();
    });
    return () => {
      document.removeEventListener('keydown', onKey);
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      (last.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);
  return panel;
}

export function Modal({ open, onClose, label, children, className = '', align = 'center' }: { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string; align?: 'center' | 'sheet' }) {
  const panel = useDialogA11y(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className={`fixed inset-0 z-[80] flex justify-center ${align === 'sheet' ? 'items-end sm:items-center' : 'items-center'} p-0 sm:p-6`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            className={`relative max-h-[100dvh] w-full overflow-y-auto bg-ivory shadow-lift outline-none sm:max-h-[92vh] ${align === 'sheet' ? 'rounded-t-[22px] sm:rounded-card' : 'rounded-card'} ${className}`}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- toasts ---------- */
export function Toasts() {
  const { toasts, dismissToast, t } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[120] flex flex-col items-center gap-2 px-4 sm:bottom-8" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((x) => (
          <motion.div key={x.id} layout initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}
            className="pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-ivory shadow-lift">
            {x.kind === 'success' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-gold" /> : x.kind === 'error' ? <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-300" /> : <Info size={18} className="mt-0.5 shrink-0 text-gold" />}
            <span className="leading-snug">{x.message}</span>
            <button className="-me-1 ms-1 rounded-full p-1 text-ivory/60 hover:text-ivory" onClick={() => dismissToast(x.id)} aria-label={t('close')}><X size={14} /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="skeleton aspect-[4/3.4]" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-5 w-2/3 rounded" />
        <div className="skeleton h-5 w-1/2 rounded" />
        <div className="skeleton h-10 w-full rounded-full" />
      </div>
    </div>
  );
}
