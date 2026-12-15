import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, X, ShieldAlert, ArrowRight } from 'lucide-react';
import { useStore } from '../store';
import { useNavigate, type Route } from '../router';
import { Modal, SmartImage, PriceTag, useDialogA11y } from './ui';
import { matchesQuery } from '../lib/catalog';
import { WhatsAppIcon } from './icons';
import { whatsappLink } from '../lib/format';
import { resolveSrc } from '../lib/image';

const NAV: { to: string; key: 'home' | 'shop' | 'collections' | 'about' | 'contact'; match: Route['name'][] }[] = [
  { to: 'home', key: 'home', match: ['home'] },
  { to: 'shop', key: 'shop', match: ['shop', 'product'] },
  { to: 'collections', key: 'collections', match: ['collections'] },
  { to: 'about', key: 'about', match: ['about'] },
  { to: 'contact', key: 'contact', match: ['contact'] },
];

export function Logo({ light = false }: { light?: boolean }) {
  const { settings, p } = useStore();
  if (settings.logo) {
    return <img src={resolveSrc(settings.logo)} alt={p(settings.businessName)} className="h-9 w-auto max-w-[180px] object-contain" />;
  }
  const name = p(settings.businessName).trim();
  const [first, ...rest] = name.split(/\s+/);
  return (
    <span className={`flex flex-col leading-none ${light ? 'text-ivory' : 'text-ink'}`}>
      <span className="font-serif text-[1.65rem] font-semibold tracking-[0.2em] ltr:ps-[0.1em] rtl:tracking-normal">{first}</span>
      {rest.length > 0 && <span className="mt-1 text-[0.58rem] font-medium uppercase tracking-[0.34em] opacity-70 rtl:tracking-normal">{rest.join(' ')}</span>}
    </span>
  );
}

export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useStore();
  return (
    <div role="group" aria-label={t('language')} className={`inline-flex items-center rounded-full border border-ink/15 p-0.5 text-[0.8rem] font-medium ${className}`}>
      {(['en', 'ar'] as const).map((l) => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} lang={l}
          className={`min-h-[38px] min-w-[44px] rounded-full px-3 transition ${lang === l ? 'bg-ink text-ivory' : 'text-ink/70 hover:text-ink'}`}>
          {l === 'en' ? 'EN' : 'عربي'}
        </button>
      ))}
    </div>
  );
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { publishedProducts, categories, t, p, setFilters, resetFilters } = useStore();
  const go = useNavigate();
  const [q, setQ] = useState('');
  useEffect(() => { if (open) setQ(''); }, [open]);
  const results = useMemo(() => (q.trim() ? publishedProducts.filter((x) => matchesQuery(x, q, categories)).slice(0, 6) : []), [q, publishedProducts, categories]);
  const submit = () => {
    resetFilters();
    setFilters({ query: q.trim() });
    onClose();
    go('shop');
  };
  return (
    <Modal open={open} onClose={onClose} label={t('search')} className="max-w-2xl !rounded-b-card sm:!rounded-card">
      <form role="search" onSubmit={(e) => { e.preventDefault(); submit(); }} className="p-5 sm:p-7">
        <div className="flex items-center gap-3 border-b border-ink/15 pb-3">
          <Search size={20} className="shrink-0 text-ink/50" />
          <input data-autofocus id="site-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('search')}
            className="min-h-[44px] w-full bg-transparent font-serif text-xl text-ink placeholder:text-ink/35 focus:outline-none" autoComplete="off" />
          <button type="button" onClick={onClose} className="icon-btn shrink-0" aria-label={t('close')}><X size={20} /></button>
        </div>
        <div className="mt-4 min-h-[120px]" aria-live="polite">
          {q.trim() === '' ? (
            <p className="py-6 text-sm text-ink-soft">{t('searchHint')}</p>
          ) : results.length === 0 ? (
            <p className="py-6 text-sm text-ink-soft">{t('noSearchMatches')}</p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {results.map((r) => (
                <li key={r.id}>
                  <a href={`#product-${r.slug}`} onClick={onClose} className="flex items-center gap-4 rounded-xl py-3 transition hover:bg-ink/[0.03]">
                    <SmartImage src={r.images[0]} alt="" className="h-16 w-20 shrink-0 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-lg">{p(r.name)}</span>
                      <PriceTag product={r} />
                    </span>
                    <ArrowRight size={16} className="text-ink/40 rtl:rotate-180" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {q.trim() !== '' && (
          <button type="submit" className="btn-primary mt-2 w-full sm:w-auto">{t('showResults')}</button>
        )}
      </form>
    </Modal>
  );
}

function MobileMenu({ open, onClose, route }: { open: boolean; onClose: () => void; route: Route }) {
  const { t, settings } = useStore();
  const panel = useDialogA11y(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
          <motion.div ref={panel} role="dialog" aria-modal="true" aria-label={t('menu')} tabIndex={-1}
            className="absolute inset-y-0 end-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-ivory p-6 shadow-lift outline-none"
            initial={{ x: 'var(--x0)' }} animate={{ x: 0 }} exit={{ x: 'var(--x0)' }}
            style={{ ['--x0' as string]: document.documentElement.dir === 'rtl' ? '-100%' : '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center justify-between">
              <Logo />
              <button className="icon-btn" onClick={onClose} aria-label={t('menuClose')}><X size={22} /></button>
            </div>
            <nav aria-label={t('menu')} className="mt-10 flex flex-col">
              {NAV.map((n, i) => (
                <motion.a key={n.to} href={`#${n.to}`} onClick={onClose} aria-current={n.match.includes(route.name) ? 'page' : undefined}
                  initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05, duration: 0.35 }}
                  className={`border-b border-ink/10 py-4 font-serif text-[1.9rem] ${n.match.includes(route.name) ? 'text-gold-deep' : 'text-ink'}`}>
                  {t(n.key)}
                </motion.a>
              ))}
            </nav>
            <div className="mt-8 flex flex-col gap-4">
              <LanguageSwitch className="self-start" />
              <a className="btn-olive" href={whatsappLink(settings.whatsapp, '')} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />{t('whatsappEnquiry')}</a>
              <a className="btn-outline btn-sm self-start" href="#admin" onClick={onClose}><ShieldAlert size={15} />{t('adminDemo')}</a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Header({ route }: { route: Route }) {
  const { t, wishlist, settings } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 16);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); }, [route]);
  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-ivory/90 shadow-[0_1px_0_rgb(var(--ink)/0.08),0_10px_30px_-18px_rgb(var(--ink)/0.25)] backdrop-blur-md' : 'bg-ivory'}`}>
        <div className={`container-x flex items-center justify-between gap-4 transition-all duration-300 ${scrolled ? 'h-[64px]' : 'h-[76px]'}`}>
          <a href="#home" aria-label={settings.businessName.en} className="shrink-0 rounded-lg"><Logo /></a>
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => {
              const active = n.match.includes(route.name);
              return (
                <a key={n.to} href={`#${n.to}`} aria-current={active ? 'page' : undefined}
                  className={`relative rounded-full px-4 py-2 text-[0.92rem] font-medium transition ${active ? 'text-ink' : 'text-ink/65 hover:text-ink'}`}>
                  {t(n.key)}
                  {active && <motion.span layoutId="nav-dot" className="absolute inset-x-4 -bottom-0.5 h-px bg-gold-deep" />}
                </a>
              );
            })}
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button className="icon-btn" onClick={() => setSearch(true)} aria-label={t('search')}><Search size={21} /></button>
            <a href="#wishlist" className="icon-btn relative" aria-label={`${t('wishlist')} (${wishlist.length})`}>
              <Heart size={21} />
              <AnimatePresence>
                {wishlist.length > 0 && (
                  <motion.span key={wishlist.length} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute end-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold-deep px-1 text-[0.65rem] font-semibold text-white">
                    {wishlist.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </a>
            <LanguageSwitch className="hidden sm:inline-flex" />
            <a href="#admin" className="btn-outline btn-sm ms-1 hidden xl:inline-flex" title={t('adminDemo')}><ShieldAlert size={15} />{t('adminDemo')}</a>
            <button className="icon-btn lg:hidden" onClick={() => setMenu(true)} aria-label={t('menuOpen')} aria-expanded={menu}><Menu size={23} /></button>
          </div>
        </div>
      </header>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
      <MobileMenu open={menu} onClose={() => setMenu(false)} route={route} />
    </>
  );
}
