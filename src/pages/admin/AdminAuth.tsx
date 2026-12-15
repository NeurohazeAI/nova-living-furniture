import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { KeyRound, Loader2, LockKeyhole } from 'lucide-react';
import { auth } from '../../data/supabase';
import { Modal } from '../../components/ui';

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'needsClaim'; email: string; hasAdmin: boolean }
  | { status: 'admin'; email: string };

/** Tracks the Supabase session and whether the signed-in user is the site admin. */
export function useAdminAuth() {
  const [state, setState] = useState<AuthState>({ status: 'loading' });
  const refresh = useCallback(async () => {
    try {
      const s = await auth.session();
      if (!s) return setState({ status: 'signedOut' });
      const email = s.user.email ?? '';
      if (await auth.isAdmin()) return setState({ status: 'admin', email });
      setState({ status: 'needsClaim', email, hasAdmin: await auth.hasAdmin() });
    } catch {
      setState({ status: 'signedOut' });
    }
  }, []);
  useEffect(() => {
    void refresh();
    return auth.onChange(() => void refresh());
  }, [refresh]);
  return { state, refresh };
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-[100dvh] place-items-center bg-ivory px-5 py-10" dir="ltr" lang="en">
      <div className="w-full max-w-md rounded-[24px] bg-white p-8 shadow-lift sm:p-10">{children}</div>
    </div>
  );
}

export function SignInGate() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(''); setInfo('');
    try {
      if (mode === 'in') await auth.signIn(email.trim(), password);
      else {
        if (password.length < 8) throw new Error('Use a password with at least 8 characters.');
        const signedIn = await auth.signUp(email.trim(), password);
        if (!signedIn) { setInfo('Account created. Confirm your email address, then sign in here.'); setMode('in'); }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally { setBusy(false); }
  };

  return (
    <Shell>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-olive/15 text-olive-deep"><LockKeyhole size={26} strokeWidth={1.5} /></span>
      <p className="eyebrow mt-6">Admin</p>
      <h1 className="mt-2 font-serif text-[2.2rem] leading-tight">{mode === 'in' ? 'Sign in' : 'Create the owner account'}</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        {mode === 'in' ? 'Only the site owner can edit products and images.' : 'Use this once, for the person who will manage the catalogue. You will need the one-time setup code.'}
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div><label className="label" htmlFor="adm-email">Email</label>
          <input id="adm-email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} data-testid="auth-email" data-autofocus /></div>
        <div><label className="label" htmlFor="adm-pw">Password</label>
          <input id="adm-pw" className="input" type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} required value={password} onChange={(e) => setPassword(e.target.value)} data-testid="auth-password" /></div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {info && <p role="status" className="rounded-xl bg-olive/10 px-4 py-3 text-sm text-olive-deep">{info}</p>}
        <button className="btn-primary w-full" disabled={busy || !email || !password} data-testid="auth-submit">
          {busy && <Loader2 size={16} className="animate-spin" />}{mode === 'in' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      <div className="mt-5 flex items-center justify-between text-sm">
        <button type="button" className="underline underline-offset-4 text-ink-soft" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setError(''); setInfo(''); }}>
          {mode === 'in' ? 'First time? Create the owner account' : 'I already have an account'}
        </button>
        <a className="text-ink-soft underline underline-offset-4" href="#home">Back to website</a>
      </div>
    </Shell>
  );
}

export function ClaimGate({ email, hasAdmin, onDone }: { email: string; hasAdmin: boolean; onDone: () => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await auth.claim(code); onDone(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  };
  return (
    <Shell>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/20 text-gold-deep"><KeyRound size={26} strokeWidth={1.5} /></span>
      <p className="eyebrow mt-6">Signed in as {email}</p>
      {hasAdmin ? (
        <>
          <h1 className="mt-2 font-serif text-[2.2rem] leading-tight">No admin access</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">This account is not the site owner, so it cannot edit anything. Sign in with the owner account.</p>
        </>
      ) : (
        <>
          <h1 className="mt-2 font-serif text-[2.2rem] leading-tight">Claim ownership</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">No owner has been set yet. Enter the one-time setup code to make this account the owner.</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div><label className="label" htmlFor="adm-code">Setup code</label>
              <input id="adm-code" className="input font-mono" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" data-testid="claim-code" data-autofocus /></div>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
            <button className="btn-primary w-full" disabled={busy || !code.trim()} data-testid="claim-submit">{busy && <Loader2 size={16} className="animate-spin" />}Become the owner</button>
          </form>
        </>
      )}
      <button type="button" className="mt-5 text-sm text-ink-soft underline underline-offset-4" onClick={() => void auth.signOut()}>Sign out</button>
    </Shell>
  );
}

export function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const close = () => { setPw(''); setPw2(''); setError(''); setDone(false); onClose(); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return setError('Use at least 8 characters.');
    if (pw !== pw2) return setError('The two passwords do not match.');
    setBusy(true); setError('');
    try { await auth.changePassword(pw); setDone(true); }
    catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={close} label="Change password" className="w-full max-w-md rounded-[24px] bg-white p-7 shadow-lift">
      <h2 className="font-serif text-[1.8rem] leading-tight">Change password</h2>
      {done ? (
        <>
          <p className="mt-3 text-sm text-ink-soft" role="status">Your password has been changed.</p>
          <button className="btn-primary mt-5 w-full" onClick={close}>Done</button>
        </>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div><label className="label" htmlFor="np1">New password</label><input id="np1" className="input" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} data-autofocus /></div>
          <div><label className="label" htmlFor="np2">Repeat new password</label><input id="np2" className="input" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></div>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          <div className="flex gap-3"><button type="button" className="btn-outline flex-1" onClick={close}>Cancel</button><button className="btn-primary flex-1" disabled={busy || !pw}>{busy && <Loader2 size={16} className="animate-spin" />}Save</button></div>
        </form>
      )}
    </Modal>
  );
}
