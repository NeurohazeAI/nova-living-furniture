import { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Copy, Download, FileUp, RotateCcw } from 'lucide-react';
import { useStore } from '../../store';
import { AdminCard, ConfirmDialog } from './ui';
import { makeBackup, parseBackupText, type ValidationResult } from '../../lib/validate';
import { repository } from '../../data/repository';

interface DownloadsNs { save: (r: { filename: string; data: string }) => Promise<{ status: string }> }
async function getDownloads(): Promise<DownloadsNs | null> {
  try {
    const c = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
    if (!c?.use) return null;
    return ((await Promise.race([c.use('downloads'), new Promise((r) => setTimeout(() => r(null), 1500))])) as DownloadsNs | null) ?? null;
  } catch { return null; }
}

export default function BackupAdmin() {
  const { products, categories, settings, replaceAll, resetDemo, toast, persistent } = useStore();
  const [json, setJson] = useState('');
  const [showJson, setShowJson] = useState(false);
  const [paste, setPaste] = useState('');
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [confirmImport, setConfirmImport] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const usage = repository.usage();
  const pct = usage ? Math.min(100, Math.round((usage.usedBytes / usage.limitBytes) * 100)) : 0;

  const build = () => JSON.stringify(makeBackup(products, categories, settings), null, 2);

  const doExport = async () => {
    const text = build();
    setJson(text);
    const filename = `nova-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const dl = await getDownloads();
    if (dl) {
      try { await dl.save({ filename, data: text }); toast('Backup saved'); return; }
      catch (e) { const code = (e as { code?: string })?.code; if (code === 'declined') return; }
    }
    // Fallback for environments where downloads are blocked: show the JSON so it can be copied.
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch { /* ignore */ }
    setShowJson(true);
    toast('If no download started, copy the JSON shown below instead.', 'info');
  };

  const copy = async () => {
    const text = json || build();
    setJson(text);
    try { await navigator.clipboard.writeText(text); toast('Backup copied to the clipboard'); }
    catch { setShowJson(true); toast('Copying is blocked here. Select the JSON below and copy it manually.', 'info'); }
  };

  const validate = (text: string) => { setResult(parseBackupText(text)); };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) { setResult({ ok: false, errors: ['That file is larger than 25 MB.'], warnings: [] }); return; }
    const text = await f.text();
    setPaste(text.length > 200000 ? '' : text);
    validate(text);
    if (fileRef.current) fileRef.current.value = '';
  };

  const apply = async () => {
    if (!result?.ok || !result.data) return;
    const res = await replaceAll(result.data);
    setConfirmImport(false);
    if (res.ok) { toast('Backup imported'); setResult(null); setPaste(''); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-serif text-[2.2rem] leading-none">Backup and restore</h1><p className="mt-1.5 text-sm text-ink/55">Export products, categories and settings as a JSON file. Import it later, or into another site. On a live site, import and reset replace the catalogue for every visitor.</p></div>

      {!persistent && <p className="rounded-2xl border border-gold-deep/30 bg-gold/10 p-4 text-sm text-gold-deep" role="status">Browser storage is not available here, so changes last only until you close or refresh the page. Export a backup before leaving.</p>}

      <AdminCard title="Export" description={`${products.length} products, ${categories.length} categories and all website settings.`}>
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary" onClick={() => void doExport()} data-testid="export-json"><Download size={17} />Download backup (.json)</button>
          <button className="btn-outline" onClick={() => void copy()} data-testid="copy-json"><Copy size={17} />Copy JSON</button>
          <button className="btn-ghost" onClick={() => { setJson(build()); setShowJson((s) => !s); }}>{showJson ? 'Hide' : 'Show'} JSON</button>
        </div>
        {showJson && <textarea readOnly value={json || build()} rows={10} className="input mt-4 !py-3 font-mono text-xs" aria-label="Backup JSON" onFocus={(e) => e.currentTarget.select()} data-testid="json-output" />}
        {usage && (
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm"><span>Browser storage used by this demo</span><span className="font-medium">{(usage.usedBytes / 1024).toFixed(0)} KB of about 5,000 KB</span></div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Storage used"><div className={`h-full rounded-full ${pct > 85 ? 'bg-red-600' : pct > 60 ? 'bg-gold-deep' : 'bg-olive'}`} style={{ width: `${Math.max(2, pct)}%` }} /></div>
            {pct > 60 && <p className="mt-2 text-xs text-gold-deep">Storage is getting full. Remove unused uploaded photos or switch to hosted image links.</p>}
          </div>
        )}
      </AdminCard>

      <AdminCard title="Import" description="Choose a backup file or paste its contents. Nothing changes until the file passes validation and you confirm.">
        <div className="space-y-4">
          <div>
            <input ref={fileRef} id="import-file" type="file" accept=".json,application/json" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} data-testid="import-file" />
            <label htmlFor="import-file" className="btn-outline cursor-pointer"><FileUp size={17} />Choose backup file</label>
          </div>
          <div>
            <label htmlFor="import-paste" className="label">Or paste backup JSON</label>
            <textarea id="import-paste" rows={6} className="input !py-3 font-mono text-xs" value={paste} onChange={(e) => { setPaste(e.target.value); setResult(null); }} placeholder='{ "app": "nova-living-furniture", "version": 1, … }' data-testid="import-paste" />
            <button className="btn-primary btn-sm mt-3" disabled={!paste.trim()} onClick={() => validate(paste)} data-testid="validate-import">Check backup</button>
          </div>
          {result && (
            <div className={`rounded-2xl border p-4 text-sm ${result.ok ? 'border-olive/40 bg-olive/10' : 'border-red-300 bg-red-50'}`} role="status" data-testid="import-result">
              {result.ok && result.data ? (
                <>
                  <p className="flex items-center gap-2 font-medium text-olive-deep"><CheckCircle2 size={18} />This backup is valid</p>
                  <p className="mt-2">It contains {result.data.products.length} products and {result.data.categories.length} categories. Importing replaces the {products.length} products, {categories.length} categories and settings you have now.</p>
                  {result.warnings.length > 0 && <ul className="mt-2 list-disc ps-5 text-gold-deep">{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
                  <button className="btn-primary btn-sm mt-4" onClick={() => setConfirmImport(true)} data-testid="apply-import">Replace current data</button>
                </>
              ) : (
                <>
                  <p className="flex items-center gap-2 font-medium text-red-800"><AlertTriangle size={18} />This backup cannot be imported. Nothing was changed.</p>
                  <ul className="mt-2 list-disc ps-5 text-red-800">{result.errors.slice(0, 8).map((e) => <li key={e}>{e}</li>)}{result.errors.length > 8 && <li>…and {result.errors.length - 8} more</li>}</ul>
                </>
              )}
            </div>
          )}
        </div>
      </AdminCard>

      <AdminCard title="Reset demo data" description="Restores the original sample products, categories and settings. Your own changes and uploaded images are removed.">
        <button className="btn-outline !border-red-300 text-red-700 hover:!bg-red-700 hover:!text-white" onClick={() => setConfirmReset(true)} data-testid="reset-demo"><RotateCcw size={17} />Reset demo data</button>
      </AdminCard>

      <ConfirmDialog open={confirmImport} title="Replace current data?" body="Your current products, categories and settings will be replaced with the contents of this backup. Export a backup first if you may want them back." confirmLabel="Replace data" danger onConfirm={() => void apply()} onClose={() => setConfirmImport(false)} />
      <ConfirmDialog open={confirmReset} title="Reset to demo data?" body="All your changes will be lost and the original sample catalogue will be restored." confirmLabel="Reset everything" danger onConfirm={async () => { await resetDemo(); setConfirmReset(false); }} onClose={() => setConfirmReset(false)} />
    </div>
  );
}
