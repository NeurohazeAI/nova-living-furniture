import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { ServiceHighlight, Settings, Testimonial } from '../../types';
import { useStore } from '../../store';
import { SmartImage } from '../../components/ui';
import { AdminCard, Field, ImageAdder, LocalizedField, MoveButtons, SelectField, SingleImage, TextField, Toggle, moveItem } from './ui';
import { newId, waDigits, whatsappLink, safeUrl } from '../../lib/format';
import { seedSettings } from '../../data/seed';

type Tab = 'business' | 'appearance' | 'hero' | 'promo' | 'contact' | 'about' | 'services' | 'testimonials';
const TABS: { id: Tab; label: string }[] = [
  { id: 'business', label: 'Business' }, { id: 'appearance', label: 'Colours' }, { id: 'hero', label: 'Hero' }, { id: 'promo', label: 'Promo banner' },
  { id: 'contact', label: 'Contact and social' }, { id: 'about', label: 'About' }, { id: 'services', label: 'Service highlights' }, { id: 'testimonials', label: 'Testimonials' },
];
const HEX = /^#[0-9a-fA-F]{6}$/;

function ColourField({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  const valid = HEX.test(value);
  return (
    <Field label={label} hint={hint} error={valid ? undefined : 'Use a 6-digit hex colour such as #222420.'}>
      <div className="flex items-center gap-3">
        <input type="color" aria-label={`${label} picker`} value={valid ? value : '#000000'} onChange={(e) => onChange(e.target.value.toUpperCase())} className="h-12 w-16 shrink-0 cursor-pointer rounded-xl border border-ink/15 bg-white p-1" />
        <input aria-label={`${label} hex`} className={`input max-w-[160px] uppercase ${valid ? '' : '!border-red-600'}`} value={value} onChange={(e) => onChange(e.target.value)} maxLength={7} dir="ltr" />
      </div>
    </Field>
  );
}

export default function SettingsAdmin() {
  const { settings, updateSettings, toast } = useStore();
  const [tab, setTab] = useState<Tab>('business');
  const [draft, setDraft] = useState<Settings>(() => JSON.parse(JSON.stringify(settings)));
  const [saving, setSaving] = useState(false);
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(settings), [draft, settings]);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const defaults = seedSettings();

  const problems: string[] = [];
  if (!draft.businessName.en.trim()) problems.push('Business name (English) is required.');
  for (const [k, v] of [['Primary colour', draft.primaryColour], ['Secondary colour', draft.secondaryColour], ['Accent colour', draft.accentColour]] as const) if (!HEX.test(v)) problems.push(`${k} must be a valid hex colour.`);
  if (draft.whatsapp.trim() && !/^\+?[\d\s()-]{8,20}$/.test(draft.whatsapp.trim())) problems.push('WhatsApp number should contain digits only, with an optional + and spaces.');
  if (draft.mapsUrl.trim() && !/^https:\/\//i.test(draft.mapsUrl.trim())) problems.push('Google Maps URL must start with https://');
  for (const [k, v] of [['Instagram', draft.instagram], ['Facebook', draft.facebook]] as const) if (v.trim() && !safeUrl(v)) problems.push(`${k} link must start with https://`);

  const save = async () => {
    if (problems.length) { toast(problems[0], 'error'); return; }
    setSaving(true);
    const res = await updateSettings(draft);
    setSaving(false);
    if (!res.ok) return;
  };

  const updService = (i: number, patch: Partial<ServiceHighlight>) => set('services', draft.services.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const updTst = (i: number, patch: Partial<Testimonial>) => set('testimonials', draft.testimonials.map((s, k) => (k === i ? { ...s, ...patch } : s)));

  return (
    <div className="pb-28">
      <div className="mb-6"><h1 className="font-serif text-[2.2rem] leading-none">Website settings</h1><p className="mt-1.5 text-sm text-ink/55">Changes appear on the website as soon as you save.</p></div>
      <div role="tablist" aria-label="Settings sections" className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} data-testid={`settings-tab-${t.id}`}
            className={`min-h-[42px] shrink-0 rounded-full border px-4 text-sm font-medium transition ${tab === t.id ? 'border-ink bg-ink text-ivory' : 'border-ink/15 bg-white hover:border-ink'}`}>{t.label}</button>
        ))}
      </div>

      <div role="tabpanel" className="space-y-6">
        {tab === 'business' && (
          <>
            <AdminCard title="Business details">
              <div className="space-y-5">
                <LocalizedField label="Business name" required value={draft.businessName} onChange={(v) => set('businessName', v)} error={!draft.businessName.en.trim() ? 'Enter an English business name.' : undefined} hint="The first word becomes the large part of the text logo." />
                <LocalizedField label="Tagline" value={draft.tagline} onChange={(v) => set('tagline', v)} />
              </div>
            </AdminCard>
            <AdminCard title="Brand logo" description="Optional. Without a logo the website shows the business name as a text wordmark.">
              <div className="space-y-4">
                {draft.logo && <div className="flex items-center gap-4 rounded-xl border border-ink/10 bg-ivory p-4"><SmartImage src={draft.logo} alt="Current logo" className="h-14 w-40 !bg-transparent" imgClassName="!object-contain" /><button className="btn-ghost text-red-700" onClick={() => set('logo', '')}><Trash2 size={15} />Remove logo</button></div>}
                <ImageAdder onAdd={(imgs) => set('logo', imgs[0])} allowPresets={false} label="A wide logo on a transparent PNG works best" />
              </div>
            </AdminCard>
            <AdminCard title="Pricing display">
              <Toggle checked={draft.hidePrices} onChange={(v) => set('hidePrices', v)} label="Hide all prices on the website" description="Replaces every price with “Contact for Price”. You can also hide the price of single products in the product editor." />
            </AdminCard>
          </>
        )}

        {tab === 'appearance' && (
          <AdminCard title="Brand colours" description="Applied across the whole website straight after saving." action={<button className="btn-ghost btn-sm" onClick={() => setDraft((d) => ({ ...d, primaryColour: defaults.primaryColour, secondaryColour: defaults.secondaryColour, accentColour: defaults.accentColour }))}><RotateCcw size={15} />Reset to defaults</button>}>
            <div className="grid gap-6 sm:grid-cols-3">
              <ColourField label="Primary (text, buttons)" value={draft.primaryColour} onChange={(v) => set('primaryColour', v)} />
              <ColourField label="Secondary (olive)" value={draft.secondaryColour} onChange={(v) => set('secondaryColour', v)} />
              <ColourField label="Accent (gold)" value={draft.accentColour} onChange={(v) => set('accentColour', v)} />
            </div>
            <div className="mt-6 rounded-2xl bg-ivory p-5" aria-hidden="true">
              <p className="font-serif text-2xl" style={{ color: HEX.test(draft.primaryColour) ? draft.primaryColour : undefined }}>Preview heading</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <span className="rounded-full px-5 py-2.5 text-sm text-white" style={{ background: HEX.test(draft.primaryColour) ? draft.primaryColour : '#222' }}>Primary button</span>
                <span className="rounded-full px-5 py-2.5 text-sm text-white" style={{ background: HEX.test(draft.secondaryColour) ? draft.secondaryColour : '#222' }}>WhatsApp button</span>
                <span className="rounded-full px-5 py-2.5 text-sm text-white" style={{ background: HEX.test(draft.accentColour) ? draft.accentColour : '#222' }}>Accent</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-ink/55">Keep the primary colour dark enough to read on the ivory background.</p>
          </AdminCard>
        )}

        {tab === 'hero' && (
          <>
            <AdminCard title="Hero text">
              <div className="space-y-5"><LocalizedField label="Headline" value={draft.heroHeading} onChange={(v) => set('heroHeading', v)} /><LocalizedField label="Description" value={draft.heroDescription} onChange={(v) => set('heroDescription', v)} multiline rows={3} /></div>
            </AdminCard>
            <AdminCard title="Hero images" description="Two or more images become an automatic slider with manual controls. Use wide images (16:9 or wider).">
              <ul className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-testid="hero-list">
                {draft.heroImages.map((im, i) => (
                  <li key={`${i}-${im.slice(-20)}`} className="overflow-hidden rounded-2xl border border-ink/10">
                    <SmartImage src={im} alt={`Hero image ${i + 1}`} className="aspect-[16/9]" />
                    <div className="flex items-center justify-between p-2"><MoveButtons index={i} count={draft.heroImages.length} onMove={(d) => set('heroImages', moveItem(draft.heroImages, i, d))} label={`hero image ${i + 1}`} />
                      <button className="icon-btn text-red-700" onClick={() => set('heroImages', draft.heroImages.filter((_, k) => k !== i))} aria-label={`Remove hero image ${i + 1}`}><Trash2 size={17} /></button></div>
                  </li>
                ))}
              </ul>
              {draft.heroImages.length === 0 && <p className="mb-4 rounded-xl bg-gold/10 px-4 py-3 text-sm text-gold-deep">With no hero image the hero shows a plain placeholder. Add at least one.</p>}
              <ImageAdder multiple onAdd={(imgs) => set('heroImages', [...draft.heroImages, ...imgs])} label="Added images appear at the end of the slider" />
            </AdminCard>
          </>
        )}

        {tab === 'promo' && (
          <AdminCard title="Promotional banner" description="The seasonal section under Featured Pieces.">
            <div className="space-y-5">
              <Toggle checked={draft.promo.enabled} onChange={(v) => set('promo', { ...draft.promo, enabled: v })} label="Show the promotional banner" />
              <LocalizedField label="Label (small pill)" value={draft.promo.badge} onChange={(v) => set('promo', { ...draft.promo, badge: v })} />
              <LocalizedField label="Title" value={draft.promo.title} onChange={(v) => set('promo', { ...draft.promo, title: v })} />
              <LocalizedField label="Description" value={draft.promo.description} onChange={(v) => set('promo', { ...draft.promo, description: v })} multiline />
              <LocalizedField label="Button label" value={draft.promo.buttonLabel} onChange={(v) => set('promo', { ...draft.promo, buttonLabel: v })} />
              <SingleImage label="Banner image" value={draft.promo.image} onChange={(v) => set('promo', { ...draft.promo, image: v })} />
            </div>
          </AdminCard>
        )}

        {tab === 'contact' && (
          <>
            <AdminCard title="Contact details" description="Placeholder details are used in the demo. Replace them with the real business details.">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="WhatsApp number" value={draft.whatsapp} onChange={(v) => set('whatsapp', v)} placeholder="+971 50 123 4567" dir="ltr" hint="Include the country code. All WhatsApp buttons use this number." />
                <TextField label="Phone number" value={draft.phone} onChange={(v) => set('phone', v)} placeholder="+971 4 123 4567" dir="ltr" />
                <TextField label="Email address" type="email" value={draft.email} onChange={(v) => set('email', v)} dir="ltr" />
                <div className="flex items-end"><a className={`btn-outline btn-sm ${waDigits(draft.whatsapp) ? '' : 'pointer-events-none opacity-50'}`} href={whatsappLink(draft.whatsapp, 'Test message from the admin dashboard')} target="_blank" rel="noopener noreferrer">Test WhatsApp link</a></div>
              </div>
              <div className="mt-5 space-y-5">
                <LocalizedField label="Store address" value={draft.address} onChange={(v) => set('address', v)} multiline rows={2} />
                <LocalizedField label="Opening hours" value={draft.openingHours} onChange={(v) => set('openingHours', v)} multiline rows={2} />
              </div>
            </AdminCard>
            <AdminCard title="Map and directions">
              <div className="space-y-5">
                <TextField label="Google Maps URL" value={draft.mapsUrl} onChange={(v) => set('mapsUrl', v)} dir="ltr" placeholder="https://maps.app.goo.gl/…" hint="Open your location in Google Maps, press Share, copy the link. The Get Directions button opens it." />
                <Toggle checked={draft.showMapEmbed} onChange={(v) => set('showMapEmbed', v)} label="Show a live map on the page" description="Embeds Google Maps for the address above. It works on your own website; the Claude preview blocks embedded maps, so a drawn map is shown there." />
              </div>
            </AdminCard>
            <AdminCard title="Social links">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Instagram link" value={draft.instagram} onChange={(v) => set('instagram', v)} dir="ltr" placeholder="https://instagram.com/yourshop" />
                <TextField label="Facebook link" value={draft.facebook} onChange={(v) => set('facebook', v)} dir="ltr" placeholder="https://facebook.com/yourshop" />
              </div>
            </AdminCard>
          </>
        )}

        {tab === 'about' && (
          <AdminCard title="About Us content" description="Separate paragraphs with a blank line.">
            <div className="space-y-5">
              <LocalizedField label="Heading" value={draft.aboutHeading} onChange={(v) => set('aboutHeading', v)} />
              <LocalizedField label="Story" value={draft.aboutBody} onChange={(v) => set('aboutBody', v)} multiline rows={8} />
              <SingleImage label="Showroom image" value={draft.aboutImage} onChange={(v) => set('aboutImage', v)} />
            </div>
          </AdminCard>
        )}

        {tab === 'services' && (
          <AdminCard title="Service highlights" description="The “Why Choose Us” cards. Only claim what is true for the real business."
            action={<button className="btn-outline btn-sm" onClick={() => set('services', [...draft.services, { id: newId('svc'), icon: 'sparkles', title: { en: '', ar: '' }, description: { en: '', ar: '' } }])} data-testid="add-service"><Plus size={15} />Add highlight</button>}>
            <ul className="space-y-5">
              {draft.services.map((s, i) => (
                <li key={s.id} className="rounded-2xl border border-ink/10 bg-ivory/50 p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="w-44"><SelectField label="Icon" value={s.icon} onChange={(v) => updService(i, { icon: v })} options={[{ value: 'gem', label: 'Gem' }, { value: 'truck', label: 'Truck' }, { value: 'ruler', label: 'Ruler' }, { value: 'headset', label: 'Headset' }, { value: 'shield', label: 'Shield' }, { value: 'sparkles', label: 'Sparkles' }]} /></div>
                    <div className="flex"><MoveButtons index={i} count={draft.services.length} onMove={(d) => set('services', moveItem(draft.services, i, d))} label={`highlight ${i + 1}`} /><button className="icon-btn text-red-700" onClick={() => set('services', draft.services.filter((_, k) => k !== i))} aria-label={`Remove highlight ${i + 1}`}><Trash2 size={17} /></button></div>
                  </div>
                  <div className="space-y-4"><LocalizedField label="Title" value={s.title} onChange={(v) => updService(i, { title: v })} /><LocalizedField label="Description" value={s.description} onChange={(v) => updService(i, { description: v })} multiline rows={2} /></div>
                </li>
              ))}
            </ul>
          </AdminCard>
        )}

        {tab === 'testimonials' && (
          <AdminCard title="Testimonials" description="The demo testimonials are fictional. Replace them with real customer quotes you have permission to use."
            action={<button className="btn-outline btn-sm" onClick={() => set('testimonials', [...draft.testimonials, { id: newId('tst'), name: '', location: '', text: { en: '', ar: '' } }])}><Plus size={15} />Add testimonial</button>}>
            <ul className="space-y-5">
              {draft.testimonials.map((s, i) => (
                <li key={s.id} className="rounded-2xl border border-ink/10 bg-ivory/50 p-4 sm:p-5">
                  <div className="mb-4 flex items-end justify-between gap-3">
                    <div className="grid flex-1 gap-4 sm:grid-cols-2"><TextField label="Customer name" value={s.name} onChange={(v) => updTst(i, { name: v })} /><TextField label="City" value={s.location} onChange={(v) => updTst(i, { location: v })} /></div>
                    <div className="flex"><MoveButtons index={i} count={draft.testimonials.length} onMove={(d) => set('testimonials', moveItem(draft.testimonials, i, d))} label={`testimonial ${i + 1}`} /><button className="icon-btn text-red-700" onClick={() => set('testimonials', draft.testimonials.filter((_, k) => k !== i))} aria-label={`Remove testimonial ${i + 1}`}><Trash2 size={17} /></button></div>
                  </div>
                  <LocalizedField label="Quote" value={s.text} onChange={(v) => updTst(i, { text: v })} multiline rows={2} />
                </li>
              ))}
              {draft.testimonials.length === 0 && <li className="text-sm text-ink-soft">No testimonials. The section is hidden on the website.</li>}
            </ul>
          </AdminCard>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-[72px] z-30 border-t border-ink/10 bg-ivory/95 backdrop-blur md:bottom-0 md:start-[264px]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <p className={`text-sm ${problems.length ? 'text-red-700' : 'text-ink/60'}`} role={problems.length ? 'alert' : undefined}>{problems.length ? problems[0] : dirty ? 'You have unsaved changes.' : 'All changes saved.'}</p>
          <div className="flex gap-3">
            <button className="btn-outline btn-sm" disabled={!dirty} onClick={() => setDraft(JSON.parse(JSON.stringify(settings)))}>Discard</button>
            <button className="btn-primary btn-sm" disabled={!dirty || saving} onClick={() => void save()} data-testid="save-settings">{saving ? 'Saving…' : 'Save settings'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
