import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Mail, MapPin, Phone, Clock } from 'lucide-react';
import { useStore } from '../store';
import { Logo } from './Header';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './icons';
import { safeUrl, whatsappLink } from '../lib/format';

export function Footer() {
  const { t, p, settings, categories, setFilters, resetFilters } = useStore();
  const social = [
    { href: safeUrl(settings.instagram), label: t('instagram'), icon: <InstagramIcon /> },
    { href: safeUrl(settings.facebook), label: t('facebook'), icon: <FacebookIcon /> },
    { href: settings.whatsapp ? whatsappLink(settings.whatsapp, '') : '', label: t('whatsapp'), icon: <WhatsAppIcon /> },
  ].filter((s) => s.href);
  return (
    <footer className="mt-28 bg-ink text-ivory">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-ivory/70">{p(settings.tagline)}</p>
          <div className="mt-6 flex gap-2">
            {social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 text-ivory/85 transition hover:border-gold hover:text-gold">{s.icon}</a>
            ))}
          </div>
        </div>
        <nav aria-label={t('quickLinks')}>
          <h3 className="eyebrow !text-gold">{t('quickLinks')}</h3>
          <ul className="mt-5 space-y-3 text-[0.95rem] text-ivory/80">
            {(['home', 'shop', 'collections', 'about', 'contact', 'wishlist'] as const).map((k) => (
              <li key={k}><a className="inline-block py-0.5 transition hover:text-gold" href={`#${k}`}>{t(k)}</a></li>
            ))}
            <li><a className="inline-block py-0.5 text-ivory/55 transition hover:text-gold" href="#admin">{t('adminDemo')}</a></li>
          </ul>
        </nav>
        <nav aria-label={t('categories')}>
          <h3 className="eyebrow !text-gold">{t('categories')}</h3>
          <ul className="mt-5 space-y-3 text-[0.95rem] text-ivory/80">
            {categories.map((c) => (
              <li key={c.id}>
                <a className="inline-block py-0.5 transition hover:text-gold" href="#shop" onClick={() => { resetFilters(); setFilters({ categoryId: c.id }); }}>{p(c.name)}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="eyebrow !text-gold">{t('contact')}</h3>
          <ul className="mt-5 space-y-4 text-[0.95rem] text-ivory/80">
            <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-gold" /><span>{p(settings.address)}</span></li>
            <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-gold" /><bdi dir="ltr">{settings.phone}</bdi></li>
            <li className="flex gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-gold" /><span className="break-all">{settings.email}</span></li>
            <li className="flex gap-3"><Clock size={18} className="mt-0.5 shrink-0 text-gold" /><span>{p(settings.openingHours)}</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col gap-3 py-6 text-[0.8rem] text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {p(settings.businessName)}. {t('rights')}</p>
          <p className="max-w-xl sm:text-end">{t('demoFooter')}</p>
        </div>
      </div>
    </footer>
  );
}

export function FloatingActions() {
  const { settings, t } = useStore();
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const on = () => setShowTop(window.scrollY > 640);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className="pointer-events-none fixed bottom-5 end-4 z-40 flex flex-col items-end gap-3 sm:bottom-7 sm:end-7">
      <AnimatePresence>
        {showTop && (
          <motion.button key="top" initial={{ opacity: 0, y: 12, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.9 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={t('backToTop')}
            className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-ink shadow-lift ring-1 ring-ink/10 transition hover:bg-white">
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
      {settings.whatsapp && (
        <a href={whatsappLink(settings.whatsapp, '')} target="_blank" rel="noopener noreferrer" aria-label={t('chatWhatsapp')}
          className="pointer-events-auto relative flex h-14 w-14 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-lift transition hover:scale-105 hover:bg-[#188A45]">
          <WhatsAppIcon size={28} />
        </a>
      )}
    </div>
  );
}
