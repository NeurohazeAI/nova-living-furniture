import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../store';
import { Reveal, SectionHeading, SmartImage, DemoTag } from '../components/ui';
import { ContactInfoList, MapCard } from '../components/ContactSection';
import { WhatsAppIcon } from '../components/icons';
import { whatsappLink } from '../lib/format';
import { serviceIcon } from './Home';

export function Collections() {
  const { categories, publishedProducts, t, p, setFilters, resetFilters } = useStore();
  return (
    <div className="container-x pb-8 pt-8 sm:pt-12">
      <header className="mb-12"><p className="eyebrow mb-3">{t('collections')}</p><h1 className="h-display text-[2.6rem] sm:text-[3.4rem]">{t('collectionsTitle')}</h1><p className="mt-3 max-w-xl text-ink-soft">{t('collectionsSub')}</p></header>
      <div className="space-y-6">
        {categories.map((c, i) => {
          const items = publishedProducts.filter((x) => x.categoryId === c.id);
          return (
            <Reveal key={c.id}>
              <a href="#shop" onClick={() => { resetFilters(); setFilters({ categoryId: c.id }); }} className={`group grid overflow-hidden rounded-[24px] bg-white shadow-soft transition hover:shadow-lift md:grid-cols-2 ${i % 2 ? 'md:[&>div:first-child]:order-2' : ''}`}>
                <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[320px]"><SmartImage src={c.image} alt="" className="absolute inset-0 h-full w-full" imgClassName="transition duration-[900ms] group-hover:scale-[1.05]" /></div>
                <div className="flex flex-col justify-center gap-4 p-8 sm:p-12">
                  <p className="eyebrow">{items.length} {t('pieces')}</p>
                  <h2 className="h-display text-[2.2rem] sm:text-[2.8rem]">{p(c.name)}</h2>
                  <div className="flex -space-x-3 rtl:space-x-reverse">
                    {items.slice(0, 4).map((x) => <SmartImage key={x.id} src={x.images[0]} alt="" className="h-14 w-14 rounded-full ring-2 ring-white" />)}
                  </div>
                  <span className="mt-2 inline-flex items-center gap-2 font-medium text-gold-deep">{t('shopNow')}<ArrowRight size={17} className="transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" /></span>
                </div>
              </a>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

export function About() {
  const { settings, p, t } = useStore();
  const paras = p(settings.aboutBody).split(/\n\s*\n/).filter(Boolean);
  return (
    <div className="container-x pb-8 pt-8 sm:pt-12">
      <header className="mb-10 max-w-3xl"><p className="eyebrow mb-3">{t('aboutTitle')}</p><h1 className="h-display text-[2.6rem] sm:text-[3.6rem]">{p(settings.aboutHeading)}</h1></header>
      <Reveal><SmartImage src={settings.aboutImage} alt={p(settings.businessName)} className="aspect-[16/8] rounded-[26px] shadow-lift" eager /></Reveal>
      <div className="mx-auto mt-14 max-w-2xl space-y-6 text-[1.1rem] leading-[1.85] text-ink-soft">
        {paras.map((x, i) => <Reveal key={i}><p className={i === 0 ? 'font-serif text-[1.55rem] leading-snug text-ink' : ''}>{x}</p></Reveal>)}
      </div>
      <section className="mt-24">
        <Reveal><SectionHeading title={t('whyChooseUs')} align="center" /></Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {settings.services.map((s, i) => { const Icon = serviceIcon(s.icon); return (
            <Reveal key={s.id} delay={i * 0.06}><div className="h-full rounded-card bg-white p-7 shadow-soft"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-olive/12 text-olive-deep"><Icon size={23} strokeWidth={1.5} /></span><h3 className="mt-5 font-serif text-[1.35rem]">{p(s.title)}</h3><p className="mt-2 text-ink-soft">{p(s.description)}</p></div></Reveal>
          ); })}
        </div>
        <p className="mt-6 text-center"><DemoTag>{t('demoContentNote')}</DemoTag></p>
      </section>
    </div>
  );
}

export function Contact() {
  const { settings, t, p, lang } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!name.trim()) er.name = t('nameRequired');
    if (!message.trim()) er.message = t('messageRequired');
    setErrors(er);
    if (Object.keys(er).length) return;
    const text = t('messageContact', { name: name.trim(), message: message.trim() }) + (phone.trim() ? `\n${phone.trim()}` : '');
    // An anchor click opens WhatsApp in a new tab with the message pre-filled. The customer reviews and presses send.
    const a = document.createElement('a');
    a.href = whatsappLink(settings.whatsapp, text);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  void p; void lang;
  return (
    <div className="container-x pb-8 pt-8 sm:pt-12">
      <header className="mb-10"><p className="eyebrow mb-3">{t('contact')}</p><h1 className="h-display text-[2.6rem] sm:text-[3.4rem]">{t('contactTitle')}</h1><p className="mt-3 max-w-xl text-ink-soft">{t('contactSub')}</p></header>
      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal>
          <form onSubmit={submit} noValidate className="h-full rounded-card bg-white p-7 shadow-soft sm:p-9" aria-label={t('contactTitle')}>
            <div className="space-y-5">
              <div>
                <label htmlFor="c-name" className="label">{t('yourName')}</label>
                <input id="c-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'c-name-e' : undefined} />
                {errors.name && <p id="c-name-e" className="mt-1.5 text-sm text-red-700" role="alert">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="c-phone" className="label">{t('yourPhone')}</label>
                <input id="c-phone" className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" dir="ltr" />
              </div>
              <div>
                <label htmlFor="c-msg" className="label">{t('yourMessage')}</label>
                <textarea id="c-msg" rows={5} className="input !py-3" value={message} onChange={(e) => setMessage(e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'c-msg-e' : undefined} />
                {errors.message && <p id="c-msg-e" className="mt-1.5 text-sm text-red-700" role="alert">{errors.message}</p>}
              </div>
              <button type="submit" className="btn-olive w-full" data-testid="contact-send"><WhatsAppIcon size={18} />{t('sendViaWhatsapp')}</button>
              <p className="text-sm text-ink/55">{t('formHint')}</p>
            </div>
          </form>
        </Reveal>
        <Reveal delay={0.08}><div className="flex h-full flex-col gap-6"><div className="rounded-card bg-white p-7 shadow-soft sm:p-9"><ContactInfoList /></div><div className="min-h-[340px] flex-1"><MapCard /></div></div></Reveal>
      </div>
    </div>
  );
}
