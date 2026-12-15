import { Clock, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { useStore } from '../store';
import { WhatsAppIcon } from './icons';
import { directionsUrl, mapEmbedUrl, waDigits, whatsappLink } from '../lib/format';

export function ContactInfoList() {
  const { t, p, settings } = useStore();
  const rows = [
    { icon: <MapPin size={20} />, label: t('storeAddress'), value: <span>{p(settings.address)}</span> },
    { icon: <Clock size={20} />, label: t('openingHours'), value: <span>{p(settings.openingHours)}</span> },
    { icon: <Phone size={20} />, label: t('phone'), value: <a className="underline-offset-4 hover:underline" href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}><bdi dir="ltr">{settings.phone}</bdi></a> },
    { icon: <Mail size={20} />, label: t('email'), value: <a className="break-all underline-offset-4 hover:underline" href={`mailto:${settings.email}`}>{settings.email}</a> },
    { icon: <WhatsAppIcon size={20} />, label: t('whatsapp'), value: waDigits(settings.whatsapp) ? <a className="underline-offset-4 hover:underline" href={whatsappLink(settings.whatsapp, '')} target="_blank" rel="noopener noreferrer"><bdi dir="ltr">{settings.whatsapp}</bdi></a> : <span>-</span> },
  ];
  return (
    <ul className="space-y-5">
      {rows.map((r) => (
        <li key={r.label} className="flex gap-4">
          <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-olive/10 text-olive-deep">{r.icon}</span>
          <div className="min-w-0">
            <p className="text-[0.75rem] font-medium uppercase tracking-wider text-ink/50 rtl:tracking-normal">{r.label}</p>
            <div className="mt-0.5 text-[1rem] leading-relaxed">{r.value}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function MapIllustration() {
  const { t } = useStore();
  return (
    <div className="relative h-full min-h-[300px] w-full overflow-hidden bg-[#E9E5D8]">
      <svg viewBox="0 0 600 420" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="600" height="420" fill="#E9E5D8" />
        <path d="M-20 300 C120 260 200 330 320 290 C440 250 520 300 640 260 V440 H-20Z" fill="#CFD8C3" />
        <path d="M430 -10 C470 70 520 90 640 80 V-10Z" fill="#CBD6D2" />
        <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
          <path d="M-10 120 L610 190" strokeWidth="16" /><path d="M120 -10 L210 430" strokeWidth="14" /><path d="M360 -10 L330 430" strokeWidth="10" />
          <path d="M-10 250 L610 330" strokeWidth="8" /><path d="M450 120 L590 420" strokeWidth="8" />
        </g>
        <g fill="#DAD4C2"><rect x="230" y="40" width="70" height="60" rx="6" /><rect x="400" y="215" width="60" height="50" rx="6" /><rect x="40" y="160" width="55" height="70" rx="6" /><rect x="420" y="30" width="90" height="50" rx="6" /></g>
      </svg>
      <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-full">
        <svg width="44" height="58" viewBox="0 0 44 58" aria-hidden="true"><path d="M22 0C10 0 0 9.6 0 21.6 0 37 22 58 22 58s22-21 22-36.4C44 9.6 34 0 22 0Z" fill="rgb(114 96 70)" /><circle cx="22" cy="21" r="8" fill="#F8F5F0" /></svg>
      </div>
      <p className="absolute inset-x-4 bottom-4 rounded-xl bg-ivory/90 px-4 py-2.5 text-center text-[0.8rem] text-ink-soft backdrop-blur">{t('mapPreviewNote')}</p>
    </div>
  );
}

export function MapCard() {
  const { t, settings, lang } = useStore();
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-card bg-white shadow-soft">
      <div className="min-h-[300px] flex-1">
        {settings.showMapEmbed ? (
          <iframe title={t('contactLocation')} src={mapEmbedUrl(settings)} className="h-full min-h-[300px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        ) : <MapIllustration />}
      </div>
      <div className="p-4">
        <a href={directionsUrl(settings, lang)} target="_blank" rel="noopener noreferrer" className="btn-primary w-full"><Navigation size={17} />{t('getDirections')}</a>
      </div>
    </div>
  );
}
