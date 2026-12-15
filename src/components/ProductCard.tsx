import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Heart, X, ArrowRight } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../store';
import { Modal, PriceTag, Reveal, SmartImage, StockBadge } from './ui';
import { WhatsAppIcon } from './icons';
import { productMessage, whatsappLink } from '../lib/format';

export function WhatsAppButton({ product, className = 'btn-olive btn-sm w-full', label }: { product: Product; className?: string; label?: string }) {
  const { settings, lang, t } = useStore();
  const href = whatsappLink(settings.whatsapp, productMessage(product, settings, lang));
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} data-testid="wa-product">
      <WhatsAppIcon size={17} />
      {label ?? t('enquireWhatsapp')}
    </a>
  );
}

export function WishlistButton({ product, className = '', size = 20 }: { product: Product; className?: string; size?: number }) {
  const { wishlist, toggleWishlist, t, p } = useStore();
  const on = wishlist.includes(product.id);
  return (
    <motion.button type="button" whileTap={{ scale: 0.82 }} onClick={() => toggleWishlist(product.id)} aria-pressed={on}
      aria-label={`${on ? t('removeFromWishlist') : t('addToWishlist')}: ${p(product.name)}`} data-testid="wish-toggle"
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-ivory/95 text-ink shadow-soft backdrop-blur transition hover:bg-white ${className}`}>
      <motion.span key={String(on)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 14 }} className="flex">
        <Heart size={size} className={on ? 'fill-gold-deep text-gold-deep' : ''} />
      </motion.span>
    </motion.button>
  );
}

/* ---- quick view context ---- */
const QV = createContext<(p: Product) => void>(() => {});
export const useQuickView = () => useContext(QV);

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);
  const open = useCallback((p: Product) => setProduct(p), []);
  const close = useCallback(() => setProduct(null), []);
  return (
    <QV.Provider value={open}>
      {children}
      <QuickViewModal product={product} onClose={close} />
    </QV.Provider>
  );
}

function QuickViewModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { t, p } = useStore();
  const [last, setLast] = useState<Product | null>(null);
  if (product && product !== last) setLast(product);
  const shown = product ?? last;
  return (
    <Modal open={!!product} onClose={onClose} label={shown ? `${t('quickView')}: ${p(shown.name)}` : t('quickView')} className="max-w-4xl" align="sheet">
      {shown && <QuickViewBody key={shown.id} product={shown} onClose={onClose} />}
    </Modal>
  );
}

function QuickViewBody({ product: shown, onClose }: { product: Product; onClose: () => void }) {
  const { t, p, categories } = useStore();
  const [idx, setIdx] = useState(0);
  const cat = categories.find((c) => c.id === shown.categoryId);
  return (
    <div className="grid md:grid-cols-[1.1fr_1fr]">
      <div className="p-3 sm:p-4">
        <SmartImage src={shown.images[idx] ?? shown.images[0] ?? ''} alt={p(shown.name)} className="aspect-[4/3.4] rounded-2xl" eager />
        {shown.images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
            {shown.images.map((im, i) => (
              <button key={i} onClick={() => setIdx(i)} aria-label={`${t('viewImage')} ${i + 1}`} aria-current={i === idx}
                className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition ${i === idx ? 'ring-gold-deep' : 'ring-transparent opacity-70 hover:opacity-100'}`}>
                <SmartImage src={im} alt="" className="h-full w-full" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-4 p-6 pt-2 sm:p-8 md:pt-8">
        <button onClick={onClose} className="icon-btn absolute end-3 top-3 z-10 bg-ivory/90 shadow-soft" aria-label={t('close')} data-autofocus><X size={20} /></button>
        <p className="eyebrow">{cat ? p(cat.name) : ''}</p>
        <h2 className="h-display -mt-2 text-[2rem]">{p(shown.name)}</h2>
        <PriceTag product={shown} size="lg" />
        <div><StockBadge status={shown.stock} /></div>
        <p className="leading-relaxed text-ink-soft">{p(shown.shortDescription)}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
          <dt className="text-ink/55">{t('sku')}</dt><dd><bdi>{shown.sku}</bdi></dd>
          <dt className="text-ink/55">{t('dimensions')}</dt><dd><bdi>{shown.dimensions}</bdi></dd>
        </dl>
        <div className="mt-auto flex flex-col gap-3 pt-2">
          <WhatsAppButton product={shown} className="btn-olive w-full" />
          <div className="flex gap-3">
            <a href={`#product-${shown.slug}`} onClick={onClose} className="btn-outline flex-1">{t('viewDetails')}<ArrowRight size={16} className="rtl:rotate-180" /></a>
            <WishlistButton product={shown} className="!bg-white ring-1 ring-ink/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- product card ---- */
export function ProductCard({ product, index = 0, priority = false, plain = false }: { product: Product; index?: number; priority?: boolean; plain?: boolean }) {
  const { t, p, categories, publishedProducts } = useStore();
  const openQuick = useQuickView();
  const cat = categories.find((c) => c.id === product.categoryId);
  const onSale = product.salePrice !== null && product.salePrice < product.price && !product.priceOnRequest;
  void publishedProducts;
  const Wrap = ({ children }: { children: ReactNode }) => (plain ? <div className="h-full">{children}</div> : <Reveal delay={(index % 4) * 0.07} className="h-full">{children}</Reveal>);
  return (
    <Wrap>
      <article className="group card flex h-full flex-col overflow-hidden transition duration-300 hover:shadow-lift" data-testid="product-card" data-sku={product.sku}>
        <div className="relative">
          <a href={`#product-${product.slug}`} className="block" aria-label={p(product.name)}>
            <SmartImage src={product.images[0] ?? ''} alt={p(product.name)} className="aspect-[4/3.4]" imgClassName="transition duration-700 ease-out group-hover:scale-[1.05]" eager={priority} />
          </a>
          <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
            {product.isNew && <span className="rounded-full bg-ink px-3 py-1 text-[0.68rem] font-medium uppercase tracking-wider text-ivory rtl:tracking-normal">{t('newBadge')}</span>}
            {onSale && <span className="rounded-full bg-gold-deep px-3 py-1 text-[0.68rem] font-medium uppercase tracking-wider text-white rtl:tracking-normal">{t('saleBadge')}</span>}
          </div>
          <div className="absolute end-3 top-3"><WishlistButton product={product} /></div>
          <button type="button" onClick={() => openQuick(product)}
            className="absolute inset-x-3 bottom-3 flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ivory/95 text-[0.85rem] font-medium text-ink shadow-soft backdrop-blur transition duration-300 hover:bg-white sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
            data-testid="quick-view">
            <Eye size={16} />{t('quickView')}
          </button>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="eyebrow !text-[0.66rem]">{cat ? p(cat.name) : ''}</p>
          <h3 className="mt-1.5 font-serif text-[1.4rem] font-medium leading-tight"><a href={`#product-${product.slug}`} className="hover:text-gold-deep">{p(product.name)}</a></h3>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <PriceTag product={product} />
            <StockBadge status={product.stock} small />
          </div>
          <div className="mt-auto pt-5"><WhatsAppButton product={product} /></div>
        </div>
      </article>
    </Wrap>
  );
}

export function ProductGrid({ products, className = '' }: { products: Product[]; className?: string }) {
  return (
    <div className={`grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 ${className}`}>
      {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
    </div>
  );
}

export { AnimatePresence };
