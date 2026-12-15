import { useEffect, useState } from 'react';
import { ArrowUpRight, FolderTree, LayoutDashboard, LogOut, Package, Save, Settings2, ShieldAlert } from 'lucide-react';
import { useStore } from '../../store';
import { Logo } from '../../components/Header';
import Overview from './Overview';
import ProductsAdmin from './ProductsAdmin';
import ProductEditor from './ProductEditor';
import CategoriesAdmin from './CategoriesAdmin';
import SettingsAdmin from './SettingsAdmin';
import BackupAdmin from './BackupAdmin';
import { ChangePasswordDialog, ClaimGate, SignInGate, useAdminAuth } from './AdminAuth';
import { auth } from '../../data/supabase';

export type Section = 'overview' | 'products' | 'categories' | 'settings' | 'backup';
const NAV: { id: Section; label: string; icon: typeof Package }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'settings', label: 'Settings', icon: Settings2 },
  { id: 'backup', label: 'Backup', icon: Save },
];

let entered = false; // remembered for the browser session so previewing a product does not log you out

function Gate({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="grid min-h-[100dvh] place-items-center bg-ivory px-5 py-10" dir="ltr" lang="en">
      <div className="w-full max-w-lg rounded-[24px] bg-white p-8 shadow-lift sm:p-10">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/20 text-gold-deep"><ShieldAlert size={28} strokeWidth={1.5} /></span>
        <p className="eyebrow mt-6">Demo admin dashboard</p>
        <h1 className="mt-2 font-serif text-[2.4rem] leading-tight">Manage the catalogue</h1>
        <p className="mt-4 leading-relaxed text-ink-soft">This is a demonstration dashboard. It has <strong className="text-ink">no real login</strong>: anyone who opens this page can edit the demo data. Changes are saved only in this browser.</p>
        <p className="mt-3 leading-relaxed text-ink-soft">Production sites must use real authentication. See the Supabase migration guide that comes with the source code.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button className="btn-primary flex-1" onClick={onEnter} data-testid="enter-admin" data-autofocus>Enter demo dashboard</button>
          <a className="btn-outline flex-1" href="#home">Back to the website</a>
        </div>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const { backend } = useStore();
  return backend === 'supabase' ? <SecureAdmin /> : <DemoAdmin />;
}

function SecureAdmin() {
  const { state, refresh } = useAdminAuth();
  const { reload } = useStore();
  const [pwOpen, setPwOpen] = useState(false);
  const adminEmail = state.status === 'admin' ? state.email : '';
  useEffect(() => { if (adminEmail) void reload(); }, [adminEmail, reload]); // admins also see unpublished products
  if (state.status === 'loading') return <div className="grid min-h-[100dvh] place-items-center text-ink/60">Loading…</div>;
  if (state.status === 'signedOut') return <SignInGate />;
  if (state.status === 'needsClaim') return <ClaimGate email={state.email} hasAdmin={state.hasAdmin} onDone={() => void refresh()} />;
  return (
    <>
      <Dashboard banner={
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="flex items-center gap-2"><ShieldAlert size={15} className="shrink-0 text-gold-deep" /><strong>Signed in</strong> as {state.email}. Changes go live for all visitors.</span>
          <button className="font-medium underline underline-offset-4" onClick={() => setPwOpen(true)} data-testid="change-password">Change password</button>
          <button className="inline-flex items-center gap-1 font-medium underline underline-offset-4" onClick={() => void auth.signOut()} data-testid="sign-out"><LogOut size={14} />Sign out</button></p>
      } />
      <ChangePasswordDialog open={pwOpen} onClose={() => setPwOpen(false)} />
    </>
  );
}

function DemoAdmin() {
  const [ok, setOk] = useState(entered);
  if (!ok) return <Gate onEnter={() => { entered = true; setOk(true); }} />;
  return <Dashboard banner={<p className="flex items-center gap-2"><ShieldAlert size={15} className="shrink-0 text-gold-deep" /><span><strong>Demo admin.</strong> Not secure. Data lives in this browser only.</span></p>} />;
}

function Dashboard({ banner }: { banner: React.ReactNode }) {
  const [section, setSection] = useState<Section>('overview');
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const { settings } = useStore();

  const go = (s: Section) => { setSection(s); setEditing(null); window.scrollTo({ top: 0 }); };
  return (
    <div dir="ltr" lang="en" className="min-h-[100dvh] bg-ivory-deep/50 font-sans">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-[264px] flex-col border-e border-ink/10 bg-ink p-5 text-ivory md:flex">
        <a href="#home" aria-label="Back to the website" className="rounded-lg"><Logo light /></a>
        <p className="mt-2 text-xs text-ivory/50">{settings.businessName.en} dashboard</p>
        <nav aria-label="Admin" className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => go(n.id)} aria-current={section === n.id ? 'page' : undefined} data-testid={`nav-${n.id}`}
              className={`flex min-h-[46px] items-center gap-3 rounded-xl px-4 text-[0.95rem] transition ${section === n.id ? 'bg-ivory text-ink' : 'text-ivory/75 hover:bg-ivory/10'}`}>
              <n.icon size={19} />{n.label}
            </button>
          ))}
        </nav>
        <a href="#shop" className="btn mt-4 border border-ivory/25 text-ivory hover:bg-ivory/10"><ArrowUpRight size={16} />View website</a>
      </aside>

      <div className="md:ps-[264px]">
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-gold-deep/25 bg-gold/20 px-4 py-2.5 text-[0.8rem] text-ink backdrop-blur sm:px-8">
          {banner}
          <a href="#home" className="shrink-0 font-medium underline underline-offset-4 md:hidden">Website</a>
        </div>
        <main className="mx-auto max-w-6xl px-4 py-7 pb-28 sm:px-8 md:pb-12">
          {editing ? (
            <ProductEditor key={editing} productId={editing} onClose={() => setEditing(null)} />
          ) : (
            <>
              {section === 'overview' && <Overview go={go} onAdd={() => { setSection('products'); setEditing('new'); }} />}
              {section === 'products' && <ProductsAdmin onEdit={setEditing} />}
              {section === 'categories' && <CategoriesAdmin />}
              {section === 'settings' && <SettingsAdmin />}
              {section === 'backup' && <BackupAdmin />}
            </>
          )}
        </main>
      </div>

      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-ink/10 bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {NAV.map((n) => (
          <button key={n.id} onClick={() => go(n.id)} aria-current={section === n.id ? 'page' : undefined} data-testid={`mnav-${n.id}`}
            className={`flex min-h-[64px] flex-col items-center justify-center gap-1 text-[0.68rem] font-medium ${section === n.id ? 'text-ink' : 'text-ink/50'}`}>
            <n.icon size={21} strokeWidth={section === n.id ? 2.2 : 1.6} />{n.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
