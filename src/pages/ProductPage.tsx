import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2, Ruler, Truck, Sparkles, Droplets, Layers, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useStore } from '../store';
import { PriceTag, Reveal, SmartImage, StockBadge, Modal } from '../components/ui';
import { ProductCard, WhatsAppButton, WishlistButton } from '../components/ProductCard';
import { materialLabel, colourLabel } from '../lib/i18n';
import { effectivePrice, priceHidden } from '../lib/format';
import { resolveSrc } from '../lib/image';

function Lightbox({ images, index, setIndex, onClose, alt }: { images: string[]; index: number; setIndex: (n: number) => void; onClose: () => void; alt: string }) {
  const { t, dir } = useStore();
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  useEffect(() => { setZoom(false); }, [index]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const next = e.key === (dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
      const prev = e.key === (dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft');
      if (next) setIndex((index + 1) % images.length);
      if (prev) setIndex((index - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', on);
    return () => document.removeEventListener('keydown', on);
  }, [index, images.length, setIndex, dir]);
  const move = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <Modal open onClose={onClose} label={alt} className="!max-h-[100dvh] !h-[100dvh] max-w-none !rounded-none bg-ink sm:!max-h-[100dvh] sm:!rounded-none" align="sheet">
      <div className="flex h-full min-h-[100dvh] flex-col text-ivory">
        <div className="flex items-center justify-between p-4">
          <p className="text-sm text-ivory/70" aria-live="polite">{index + 1} / {images.length}</p>
          <div className="flex gap-2">
            <button className="icon-btn !text-ivory hover:!bg-ivory/10" onClick={() => setZoom((z) => !z)} aria-label={t('zoomImage')} aria-pressed={zoom}>{zoom ? <ZoomOut size={22} /> : <ZoomIn size={22} />}</button>
            <button className="icon-btn !text-ivory hover:!bg-ivory/10" onClick={onClose} aria-label={t('close')} data-autofocus><X size={24} /></button>
          </div>
        </div>
        <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 pb-6 sm:px-16">
          <div className={`relative h-full max-h-[78vh] w-full max-w-5xl overflow-hidden rounded-2xl ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`} onClick={() => setZoom((z) => !z)} onMouseMove={zoom ? move : undefined}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.img key={index} src={resolveSrc(images[index])} alt={alt} initial={{ opacity: 0 }} animate={{ opacity: 1, scale: zoom ? 2.2 : 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                style={{ transformOrigin: origin }} className="h-full w-full object-contain" draggable={false} />
            </AnimatePresence>
          </div>
          {images.length > 1 && (
            <>
              <button onClick={() => setIndex((index - 1 + images.length) % images.length)} aria-label={t('previousImage')} className="absolute start-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/15 text-ivory backdrop-blur hover:bg-ivory/25 sm:start-5">{dir === 'rtl' ? <ChevronRight /> : <ChevronLeft />}</button>
              <button onClick={() => setIndex((index + 1) % images.length)} aria-label={t('nextImage')} className="absolute end-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/15 text-ivory backdrop-blur hover:bg-ivory/25 sm:end-5">{dir === 'rtl' ? <ChevronLeft /> : <ChevronRight />}</button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

function Spec({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 border-t border-ink/10 py-5 first:border-0">
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-olive/10 text-olive-deep">{icon}</span>
      <div className="min-w-0">
        <h3 className="text-[0.78rem] font-medium uppercase tracking-wider text-ink/55 rtl:tracking-normal">{title}</h3>
        <div className="mt-1 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export default function ProductPage({ slug }: { slug: string }) {
  const { products, publishedProducts, categories, settings, t, p, lang, ready, isAdmin } = useStore();
  const found = products.find((x) => x.slug === slug);
  const product = found && (found.published || isAdmin) ? found : undefined;
  const [idx, setIdx] = useState(0);
  const [lb, setLb] = useState(false);
  const thumbs = useRef<HTMLDivElement>(null);
  useEffect(() => { setIdx(0); }, [slug]);

  // SEO: title, description, structured data
  useEffect(() => {
    if (!product) return;
    const prevTitle = document.title;
    document.title = `${p(product.name)} | ${p(settings.businessName)}`;
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute('content') ?? '';
    meta?.setAttribute('content', p(product.shortDescription));
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    const { current } = effectivePrice(product);
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product', name: product.name.en, sku: product.sku, description: product.shortDescription.en,
      category: categories.find((c) => c.id === product.categoryId)?.name.en,
      material: product.materials.join(', '),
      ...(priceHidden(product, settings) ? {} : { offers: { '@type': 'Offer', priceCurrency: 'AED', price: current, availability: product.stock === 'out_of_stock' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' } }),
    }).replace(/</g, '\\u003c');
    document.head.appendChild(ld);
    return () => { document.title = prevTitle; meta?.setAttribute('content', prevDesc); ld.remove(); };
  }, [product, p, settings, categories]);

  const related = useMemo(() => {
    if (!product) return [];
    const same = publishedProducts.filter((x) => x.id !== product.id && x.categoryId === product.categoryId);
    const rest = publishedProducts.filter((x) => x.id !== product.id && x.categoryId !== product.categoryId);
    return [...same, ...rest].slice(0, 4);
  }, [product, publishedProducts]);

  if (!ready) return <div className="container-x py-24"><div className="skeleton aspect-[16/9] rounded-card" /></div>;
  if (!product) return <NotFound />;
  const cat = categories.find((c) => c.id === product.categoryId);
  const images = product.images.length ? product.images : [''];
  const alt = (n: number) => `${p(product.name)} (${n + 1}/${images.length})`;

  return (
    <article className="container-x pb-8 pt-6 sm:pt-10" itemScope itemType="https://schema.org/Product">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-ink/60">
        <a href="#shop" className="inline-flex items-center gap-1.5 hover:text-ink"><ArrowLeft size={15} className="rtl:rotate-180" />{t('backToShop')}</a>
        {cat && <><span aria-hidden="true">/</span><span>{p(cat.name)}</span></>}
      </nav>
      {!product.published && <p className="mb-6 rounded-xl border border-gold-deep/30 bg-gold/10 px-4 py-3 text-sm text-gold-deep">This product is hidden from customers. You are previewing it from the admin dashboard.</p>}

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <Reveal y={10}>
          <div className="lg:sticky lg:top-24">
            <div className="group relative">
              <button type="button" onClick={() => setLb(true)} aria-label={`${t('zoomImage')}: ${alt(idx)}`} className="block w-full cursor-zoom-in overflow-hidden rounded-[22px] shadow-soft" data-testid="main-image">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <SmartImage src={images[idx]} alt={alt(idx)} className="aspect-[4/3.4]" imgClassName="transition duration-700 group-hover:scale-[1.04]" eager />
                  </motion.div>
                </AnimatePresence>
              </button>
              <span className="pointer-events-none absolute bottom-4 end-4 flex items-center gap-2 rounded-full bg-ivory/90 px-3.5 py-2 text-xs font-medium shadow-soft backdrop-blur"><Maximize2 size={14} />{t('zoomImage')}</span>
              <div className="absolute end-4 top-4"><WishlistButton product={product} /></div>
            </div>
            {images.length > 1 && (
              <div ref={thumbs} className="mt-3 flex gap-3 overflow-x-auto pb-1 no-scrollbar" role="group" aria-label="Thumbnails">
                {images.map((im, i) => (
                  <button key={i} onClick={() => setIdx(i)} aria-label={`${t('viewImage')} ${i + 1}`} aria-current={i === idx} data-testid="thumb"
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl ring-2 transition sm:h-24 sm:w-28 ${i === idx ? 'ring-gold-deep' : 'ring-transparent opacity-65 hover:opacity-100'}`}>
                    <SmartImage src={im} alt="" className="h-full w-full" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              {cat && <p className="eyebrow">{p(cat.name)}</p>}
              {product.isNew && <span className="rounded-full bg-ink px-3 py-1 text-[0.68rem] font-medium uppercase tracking-wider text-ivory rtl:tracking-normal">{t('newBadge')}</span>}
            </div>
            <h1 className="h-display mt-3 text-[2.4rem] sm:text-[3.2rem]" itemProp="name">{p(product.name)}</h1>
            <p className="mt-3 text-sm text-ink/55">{t('sku')}: <bdi itemProp="sku" className="font-medium text-ink/80">{product.sku}</bdi></p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"><PriceTag product={product} size="lg" /><StockBadge status={product.stock} /></div>
            <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ink-soft" itemProp="description">{p(product.shortDescription)}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <WhatsAppButton product={product} className="btn-olive flex-1" />
              <WishlistToggleWide product={product} />
            </div>

            <div className="mt-10 rounded-card bg-white p-6 shadow-soft sm:p-7">
              <Spec icon={<Layers size={19} />} title={t('description')}><p className="whitespace-pre-line text-ink-soft">{p(product.description)}</p></Spec>
              <Spec icon={<Ruler size={19} />} title={t('dimensions')}><bdi>{product.dimensions || '-'}</bdi></Spec>
              <Spec icon={<Layers size={19} />} title={t('materials')}>{product.materials.map((m) => materialLabel(m, lang)).join(lang === 'ar' ? '، ' : ', ') || '-'}</Spec>
              <Spec icon={<Sparkles size={19} />} title={t('colours')}>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {product.colours.map((c) => (
                    <li key={c.name} className="flex items-center gap-2"><span className="h-5 w-5 rounded-full ring-1 ring-ink/20" style={{ background: c.hex }} aria-hidden="true" />{colourLabel(c.name, lang)}</li>
                  ))}
                  {!product.colours.length && <li>-</li>}
                </ul>
              </Spec>
              <Spec icon={<Droplets size={19} />} title={t('care')}><p className="text-ink-soft">{p(product.care) || '-'}</p></Spec>
              <Spec icon={<Truck size={19} />} title={t('delivery')}><p className="text-ink-soft">{p(product.delivery) || '-'}</p></Spec>
              <Spec icon={<Sparkles size={19} />} title={t('customisation')}><p className="text-ink-soft" data-testid="custom-info">{product.customizable ? t('customAvailable') : t('customUnavailable')}</p></Spec>
            </div>
          </div>
        </Reveal>
      </div>

      {related.length > 0 && (
        <section className="mt-24" aria-labelledby="rel-h">
          <Reveal><h2 id="rel-h" className="h-display mb-8 text-[2.1rem] sm:text-[2.6rem]">{t('relatedProducts')}</h2></Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r, i) => <ProductCard key={r.id} product={r} index={i} />)}</div>
        </section>
      )}
      {lb && <Lightbox images={images} index={idx} setIndex={setIdx} onClose={() => setLb(false)} alt={p(product.name)} />}
    </article>
  );
}

function WishlistToggleWide({ product }: { product: import('../types').Product }) {
  const { wishlist, toggleWishlist, t } = useStore();
  const on = wishlist.includes(product.id);
  return (
    <button type="button" onClick={() => toggleWishlist(product.id)} aria-pressed={on} data-testid="wish-wide" className={`btn-outline flex-1 ${on ? '!border-gold-deep !bg-gold/15 !text-ink' : ''}`}>
      {on ? t('removeFromWishlist') : t('addToWishlist')}
    </button>
  );
}

function NotFound() {
  const { t } = useStore();
  return (
    <div className="container-x py-28 text-center">
      <h1 className="h-display text-[2.4rem]">{t('productNotFound')}</h1>
      <a href="#shop" className="btn-primary mt-8">{t('backToShop')}</a>
    </div>
  );
}
