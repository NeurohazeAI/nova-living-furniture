import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Gem, Headset, Quote, Ruler, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useStore } from '../store';
import { ProductCard, ProductGrid } from '../components/ProductCard';
import { DemoTag, ProductCardSkeleton, Reveal, SectionHeading, SmartImage } from '../components/ui';
import { WhatsAppIcon } from '../components/icons';
import { ContactInfoList, MapCard } from '../components/ContactSection';
import { whatsappLink } from '../lib/format';
import type { ServiceHighlight } from '../types';

const ICONS: Record<ServiceHighlight['icon'], typeof Gem> = { gem: Gem, truck: Truck, ruler: Ruler, headset: Headset, shield: ShieldCheck, sparkles: Sparkles };
export const serviceIcon = (k: ServiceHighlight['icon']) => ICONS[k] ?? Sparkles;

function Hero() {
  const { settings, p, t, lang } = useStore();
  const reduce = useReducedMotion();
  const slides = settings.heroImages.length ? settings.heroImages : [''];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const idx = i % slides.length;
  useEffect(() => {
    if (reduce || paused || slides.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => clearInterval(id);
  }, [reduce, paused, slides.length]);
  const go = (n: number) => setI((n + slides.length) % slides.length);
  const rtl = lang === 'ar';
  return (
    <section aria-roledescription="carousel" aria-label={p(settings.heroHeading)} className="container-x pt-2 sm:pt-4"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative isolate h-[600px] overflow-hidden rounded-[26px] bg-ink sm:h-[660px] lg:h-[700px] lg:rounded-[32px]">
        <AnimatePresence initial={false}>
          <motion.div key={idx} className="absolute inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 1.4, ease: 'easeOut' }}
            aria-roledescription="slide" aria-label={`${idx + 1} / ${slides.length}`}>
            <SmartImage src={slides[idx]} alt="" className="h-full w-full" eager />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/45 to-ink/5 md:hidden" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-ink/85 via-ink/50 to-transparent md:block rtl:bg-gradient-to-l" />
        <div className="relative z-10 flex h-full flex-col justify-end p-6 pb-24 sm:p-12 sm:pb-24 md:justify-center md:pb-12 lg:p-16">
          <div className="max-w-xl">
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }} className="eyebrow !text-gold">{p(settings.businessName)}</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 font-serif text-[2.9rem] font-medium leading-[1.02] tracking-tight text-ivory sm:text-[4.2rem] lg:text-[4.9rem]" style={{ textWrap: 'balance' }}>
              {p(settings.heroHeading)}
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }} className="mt-5 max-w-md text-[1.02rem] leading-relaxed text-ivory/85">
              {p(settings.heroDescription)}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.68, duration: 0.7 }} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#shop" className="btn-light">{t('shopCollection')}<ArrowRight size={17} className="rtl:rotate-180" /></a>
              <a href={whatsappLink(settings.whatsapp, '')} target="_blank" rel="noopener noreferrer" className="btn border border-ivory/40 text-ivory hover:bg-ivory/10"><WhatsAppIcon size={18} />{t('whatsappEnquiry')}</a>
            </motion.div>
          </div>
        </div>
        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-between px-6 sm:px-12 lg:px-16">
            <div className="flex gap-2" role="group" aria-label={t('goToSlide')}>
              {slides.map((_, n) => (
                <button key={n} onClick={() => go(n)} aria-label={`${t('goToSlide')} ${n + 1}`} aria-current={n === idx} className="flex h-6 items-center">
                  <span className={`block h-[3px] rounded-full transition-all duration-500 ${n === idx ? 'w-10 bg-gold' : 'w-5 bg-ivory/45 hover:bg-ivory/75'}`} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => go(idx - 1)} aria-label={t('previousSlide')} className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/35 text-ivory backdrop-blur transition hover:bg-ivory/15">{rtl ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}</button>
              <button onClick={() => go(idx + 1)} aria-label={t('nextSlide')} className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/35 text-ivory backdrop-blur transition hover:bg-ivory/15">{rtl ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Categories() {
  const { categories, publishedProducts, t, p, setFilters, resetFilters } = useStore();
  return (
    <section className="container-x pt-24" aria-labelledby="cat-h">
      <Reveal><SectionHeading eyebrow={t('collections')} title={t('shopByCategory')} sub={t('shopByCategorySub')} /></Reveal>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {categories.map((c, i) => {
          const count = publishedProducts.filter((x) => x.categoryId === c.id).length;
          return (
            <Reveal key={c.id} delay={(i % 4) * 0.06}>
              <a href="#shop" onClick={() => { resetFilters(); setFilters({ categoryId: c.id }); }} data-testid="category-card"
                className="group relative block aspect-[4/5] overflow-hidden rounded-card bg-ivory-deep shadow-soft">
                <SmartImage src={c.image} alt="" className="absolute inset-0 h-full w-full" imgClassName="transition duration-[900ms] ease-out group-hover:scale-[1.07]" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-ivory sm:p-5">
                  <h3 className="font-serif text-[1.35rem] font-medium leading-tight sm:text-[1.6rem]">{p(c.name)}</h3>
                  <p className="mt-1 flex items-center justify-between text-[0.8rem] text-ivory/80">
                    <span>{count} {t('pieces')}</span>
                    <ArrowRight size={16} className="transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </p>
                </div>
              </a>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function Featured() {
  const { publishedProducts, t, p, ready, resetFilters, setFilters } = useStore();
  const list = useMemo(() => {
    const f = publishedProducts.filter((x) => x.featured);
    return (f.length ? f : publishedProducts).slice(0, 8);
  }, [publishedProducts]);
  return (
    <section className="container-x pt-28" aria-labelledby="feat-h">
      <Reveal>
        <SectionHeading eyebrow={p({ en: 'Showroom favourites', ar: 'مفضلات الصالة' })} title={t('featuredProducts')} sub={t('featuredSub')}
          action={<a href="#shop" onClick={() => { resetFilters(); setFilters({ sort: 'featured' }); }} className="btn-outline btn-sm self-start sm:self-auto">{t('viewAll')}<ArrowRight size={15} className="rtl:rotate-180" /></a>} />
      </Reveal>
      {ready ? <ProductGrid products={list} /> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>}
    </section>
  );
}

function Promo() {
  const { settings, p, resetFilters, setFilters } = useStore();
  const pr = settings.promo;
  if (!pr.enabled) return null;
  return (
    <section className="container-x pt-28" aria-label={p(pr.title)}>
      <Reveal>
        <div className="grid overflow-hidden rounded-[28px] bg-olive text-white shadow-lift md:grid-cols-2">
          <div className="flex flex-col justify-center gap-5 p-8 sm:p-12 lg:p-16">
            <span className="w-fit rounded-full border border-white/30 px-3.5 py-1.5 text-[0.72rem] font-medium uppercase tracking-[0.16em] text-white/90 rtl:tracking-normal">{p(pr.badge)}</span>
            <h2 className="font-serif text-[2.4rem] font-medium leading-[1.05] sm:text-[3.2rem]" style={{ textWrap: 'balance' }}>{p(pr.title)}</h2>
            <p className="max-w-md leading-relaxed text-white/85">{p(pr.description)}</p>
            <a href="#shop" onClick={() => { resetFilters(); setFilters({ sort: 'newest' }); }} className="btn-light mt-2 w-fit">{p(pr.buttonLabel)}<ArrowRight size={17} className="rtl:rotate-180" /></a>
          </div>
          <div className="relative min-h-[280px] md:min-h-[420px]">
            <SmartImage src={pr.image} alt="" className="absolute inset-0 h-full w-full" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Why() {
  const { settings, p, t } = useStore();
  return (
    <section className="mt-28 bg-ivory-deep py-24" aria-labelledby="why-h">
      <div className="container-x">
        <Reveal><SectionHeading title={t('whyChooseUs')} align="center" /></Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {settings.services.map((s, i) => {
            const Icon = serviceIcon(s.icon);
            return (
              <Reveal key={s.id} delay={i * 0.07}>
                <div className="h-full rounded-card bg-ivory p-7 shadow-soft">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-olive/12 text-olive-deep"><Icon size={26} strokeWidth={1.5} /></span>
                  <h3 className="mt-6 font-serif text-[1.45rem] font-medium">{p(s.title)}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{p(s.description)}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-6 text-center"><DemoTag>{t('demoContentNote')}</DemoTag></p>
      </div>
    </section>
  );
}

function NewArrivals() {
  const { publishedProducts, t, ready } = useStore();
  const list = useMemo(() => {
    const n = publishedProducts.filter((x) => x.isNew).sort((a, b) => b.createdAt - a.createdAt);
    return (n.length ? n : [...publishedProducts].sort((a, b) => b.createdAt - a.createdAt)).slice(0, 4);
  }, [publishedProducts]);
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <section className="container-x pt-28" aria-labelledby="new-h">
      <Reveal><SectionHeading eyebrow={t('newBadge')} title={t('newArrivals')} sub={t('newArrivalsSub')} /></Reveal>
      <div ref={scroller} className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 no-scrollbar sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
        {ready ? list.map((pr, i) => (
          <div key={pr.id} className="w-[80%] min-w-0 shrink-0 snap-start sm:w-[46%] lg:w-auto"><ProductCard product={pr} index={i} /></div>
        )) : Array.from({ length: 4 }, (_, i) => <div key={i} className="w-[80%] shrink-0 lg:w-auto"><ProductCardSkeleton /></div>)}
      </div>
    </section>
  );
}

function AboutTeaser() {
  const { settings, p, t } = useStore();
  const first = p(settings.aboutBody).split(/\n\s*\n/)[0];
  return (
    <section className="container-x pt-28" aria-labelledby="about-h">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal><SmartImage src={settings.aboutImage} alt={p(settings.businessName)} className="aspect-[4/3.3] rounded-[26px] shadow-lift" /></Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow mb-4">{t('aboutShowroom')}</p>
          <h2 className="h-display text-[2.2rem] sm:text-[2.9rem]">{p(settings.aboutHeading)}</h2>
          <p className="mt-5 max-w-xl text-[1.02rem] leading-relaxed text-ink-soft">{first}</p>
          <a href="#about" className="btn-outline mt-8">{t('learnMore')}<ArrowRight size={17} className="rtl:rotate-180" /></a>
        </Reveal>
      </div>
    </section>
  );
}

function Testimonials() {
  const { settings, p, t } = useStore();
  if (!settings.testimonials.length) return null;
  return (
    <section className="container-x pt-28" aria-labelledby="tst-h">
      <Reveal><SectionHeading title={t('testimonials')} sub={t('testimonialsNote')} align="center" /></Reveal>
      <div className="grid gap-5 md:grid-cols-3">
        {settings.testimonials.map((x, i) => (
          <Reveal key={x.id} delay={i * 0.08}>
            <figure className="flex h-full flex-col rounded-card bg-white p-7 shadow-soft">
              <Quote size={30} className="text-gold" strokeWidth={1.4} />
              <blockquote className="mt-4 flex-1 font-serif text-[1.35rem] leading-snug">{p(x.text)}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-5 text-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive/15 font-serif text-lg text-olive-deep">{x.name.slice(-1)}</span>
                <span><span className="block font-medium">{x.name}</span><span className="text-ink/55">{x.location}</span></span>
                <DemoTag>{t('demoBadge')}</DemoTag>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function ContactBand() {
  const { t } = useStore();
  return (
    <section className="container-x pt-28" aria-labelledby="contact-h">
      <Reveal><SectionHeading eyebrow={t('contact')} title={t('contactLocation')} sub={t('placeholderContact')} /></Reveal>
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <div className="rounded-card bg-white p-7 shadow-soft sm:p-9"><ContactInfoList /></div>
          <MapCard />
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <Featured />
      <Promo />
      <Why />
      <NewArrivals />
      <AboutTeaser />
      <Testimonials />
      <ContactBand />
    </>
  );
}
