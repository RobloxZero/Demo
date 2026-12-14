import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowUpRight, Check, ChevronRight, CircleDot, Code2, Copy,
  FileCode2, FolderOpen, Globe2, LockKeyhole, LogOut, Save, ShieldCheck,
  Sparkles, Terminal, Trash2, Zap,
} from 'lucide-react';
import { LiquidChromeHero } from '@/components/ui/liquid-chrome-hero';
import { supabase } from '@/lib/supabase';

const loaderSnippet = 'loadstring(game:HttpGet("https://aeonx.bond/loader"))()';
const starterScript = '-- AEONX loader is ready. return true';
type LoaderStatus = 'checking' | 'online' | 'offline';
type AuthMode = 'signin' | 'signup';

function Logo({ compact = false }: { compact?: boolean }) {
  return <a className={compact ? 'brand brand-compact' : 'brand'} href="/" aria-label="AEONX home"><img src="/1797230414258.png" alt="AEONX rabbit mark" className="brand-image" />{!compact && <span className="brand-wordmark">AEONX</span>}</a>;
}

function useLoaderStatus() {
  const [status, setStatus] = useState<LoaderStatus>('checking');
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  useEffect(() => {
    let mounted = true;
    void (async () => {
      const { data, error } = await supabase.from('silo_loader').select('updated_at').eq('id', 1).maybeSingle();
      if (!mounted) return;
      if (error || !data) { setStatus('offline'); return; }
      setStatus('online'); setUpdatedAt(data.updated_at);
    })();
    return () => { mounted = false; };
  }, []);
  return { status, updatedAt };
}

function CopyButton({ value, compact = false }: { value: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  };
  return <button className={compact ? 'copy-button copy-button-compact' : 'copy-button'} onClick={copy} type="button">{copied ? <Check size={15} strokeWidth={2.4} /> : <Copy size={15} />}{copied ? 'Copied' : compact ? 'Copy' : 'Copy loader'}</button>;
}

function ScrollDock({ endpoint }: { endpoint: string }) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => { const onScroll = () => setVisible(window.scrollY > 120); window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); return () => window.removeEventListener('scroll', onScroll); }, []);
  const copy = async () => { try { await navigator.clipboard.writeText(endpoint); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); } };
  return <motion.div initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 20, x: '-50%' }} className="scroll-dock"><code>{endpoint}</code><button type="button" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied!' : 'Copy'}</button></motion.div>;
}

function LandingPage() {
  const { status } = useLoaderStatus();
  return <div className="liquid-page">
    <LiquidChromeHero endpoint={loaderSnippet} />
    <main className="liquid-main">
      <section className="liquid-features-intro"><div><span className="liquid-section-kicker">THE AEONX SYSTEM</span><h2>Less surface.<br /><span>More signal.</span></h2></div><p>Everything your loader needs to stay stable, controlled, and ready for the next run.</p></section>
      <section className="liquid-feature-grid" aria-label="AEONX features">
        <motion.article whileHover={{ y: -6 }} className="liquid-feature-card liquid-feature-card-wide"><div className="liquid-card-number">01 / DEPLOYMENT</div><div className="liquid-card-icon"><Zap size={19} /></div><h3>Instant propagation</h3><p>Save from the private workspace and the active endpoint updates in place. No changing links. No stale copies.</p><div className="liquid-card-line"><i /><span /><i /></div></motion.article>
        <motion.article whileHover={{ y: -6 }} className="liquid-feature-card"><div className="liquid-card-number">02 / CONTROL</div><div className="liquid-card-icon"><ShieldCheck size={19} /></div><h3>Private by design</h3><p>Your edit surface stays gated while the deployed output remains intentionally public.</p><strong className="liquid-card-status"><i /> {status === 'online' ? 'LOADER ONLINE' : 'LOADER READY'}</strong></motion.article>
        <motion.article whileHover={{ y: -6 }} className="liquid-feature-card"><div className="liquid-card-number">03 / FOCUS</div><div className="liquid-card-icon"><Code2 size={19} /></div><h3>Nothing in the way</h3><p>A focused monospace workspace for the only thing that matters here: the script you want to run.</p><div className="liquid-code-bars"><i /><i /><i /><i /></div></motion.article>
      </section>
      <section className="liquid-closing"><span className="liquid-section-kicker">PUBLIC ENDPOINT / STABLE</span><h2>The endpoint stays<br /><span>beautifully boring.</span></h2><a href="/admin">Open the workspace <ArrowUpRight size={15} /></a></section>
    </main>
    <ScrollDock endpoint={loaderSnippet} />
  </div>;
}

function AuthCard() {
  const [mode, setMode] = useState<AuthMode>('signin'); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setBusy(true); setError(''); setMessage(''); const result = mode === 'signin' ? await supabase.auth.signInWithPassword({ email, password }) : await supabase.auth.signUp({ email, password }); setBusy(false); if (result.error) { setError('Could not continue with those details. Check your email and password, then try again.'); return; } if (mode === 'signup' && !result.data.session) { setMessage('Account created. Sign in to open the workspace.'); setMode('signin'); setPassword(''); } };
  return <div className="auth-layout"><div className="auth-side-panel"><Logo /><div className="auth-side-copy"><div className="eyebrow"><span className="eyebrow-line" /> PRIVATE WORKSPACE</div><h1>Keep the source<br /><span>close.</span></h1><p>Deploy from a quiet, focused room built for the code that powers your loader.</p></div><div className="auth-side-foot"><span className="status-dot status-dot-static" /> AEONX access layer / encrypted session</div></div><div className="auth-form-panel"><a href="/" className="back-link"><ChevronRight size={15} className="back-chevron" /> Back to AEONX</a><div className="auth-form-wrap"><div className="auth-icon"><LockKeyhole size={19} /></div><div className="eyebrow"><span className="eyebrow-line" /> {mode === 'signin' ? 'WELCOME BACK' : 'FIRST ACCESS'}</div><h2>{mode === 'signin' ? 'Open the workspace.' : 'Create your access.'}</h2><p className="auth-intro">{mode === 'signin' ? 'Sign in to manage the active loader.' : 'Create an account to manage your private loader workspace.'}</p><form onSubmit={submit} className="auth-form"><label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@domain.com" required /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" minLength={6} required /></label>{error && <div className="form-message form-error">{error}</div>}{message && <div className="form-message form-success">{message}</div>}<button className="button button-primary button-full" type="submit" disabled={busy}>{busy ? 'Opening...' : mode === 'signin' ? 'Sign in' : 'Create account'} <ArrowUpRight size={16} /></button></form><button className="mode-switch" type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setMessage(''); }}>{mode === 'signin' ? 'Need an account? Create one' : 'Already have access? Sign in'}</button></div></div></div>;
}

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null); const [authReady, setAuthReady] = useState(false);
  useEffect(() => { let mounted = true; void (async () => { const { data } = await supabase.auth.getSession(); if (mounted) { setSession(data.session); setAuthReady(true); } })(); const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => { void (async () => { if (mounted) setSession(nextSession); })(); }); return () => { mounted = false; listener.subscription.unsubscribe(); }; }, []);
  if (!authReady) return <div className="loading-screen"><Logo /><span className="loading-bar" /></div>;
  if (!session) return <AuthCard />;
  return <Editor session={session} />;
}

function Editor({ session }: { session: Session }) {
  const [script, setScript] = useState(starterScript); const [savedScript, setSavedScript] = useState(starterScript); const [updatedAt, setUpdatedAt] = useState<string | null>(null); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [notice, setNotice] = useState(''); const [error, setError] = useState(''); const fileInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { let mounted = true; void (async () => { const { data, error: loadError } = await supabase.from('silo_loader').select('script_content, updated_at').eq('id', 1).maybeSingle(); if (!mounted) return; if (loadError) setError('Could not load the active script.'); else if (data) { setScript(data.script_content); setSavedScript(data.script_content); setUpdatedAt(data.updated_at); } setLoading(false); })(); return () => { mounted = false; }; }, []);
  const lineCount = useMemo(() => Math.max(1, script.split(String.fromCharCode(10)).length), [script]); const hasChanges = script !== savedScript; const updatedLabel = updatedAt ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(updatedAt)) : 'Not deployed';
  const save = async () => { setSaving(true); setNotice(''); setError(''); const now = new Date().toISOString(); const { error: saveError } = await supabase.from('silo_loader').update({ script_content: script, updated_at: now }).eq('id', 1); setSaving(false); if (saveError) { setError('Could not deploy this script. Try again.'); return; } setSavedScript(script); setUpdatedAt(now); setNotice('Deployed to the public loader.'); };
  const clearScript = async () => { setSaving(true); setNotice(''); setError(''); const now = new Date().toISOString(); const { error: clearError } = await supabase.from('silo_loader').update({ script_content: '', updated_at: now }).eq('id', 1); setSaving(false); if (clearError) { setError('Could not clear the active script. Try again.'); return; } setScript(''); setSavedScript(''); setUpdatedAt(now); setNotice('The public loader is now empty.'); };
  const onFilePick = async (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; setNotice(''); setError(''); try { const text = await file.text(); setScript(text); setNotice('Loaded ' + file.name + '. Review it, then Save & deploy.'); } catch { setError('Could not read that file. Try again.'); } };
  return <div className="admin-shell"><header className="admin-header"><Logo /><div className="admin-header-center"><span className="admin-breadcrumb">WORKSPACE</span><ChevronRight size={14} /><span>ACTIVE LOADER</span></div><div className="admin-header-actions"><span className="signed-in-label">{session.user.email}</span><button className="icon-button" onClick={() => { void supabase.auth.signOut(); }} type="button" title="Sign out"><LogOut size={17} /></button></div></header><main className="editor-main"><div className="editor-title-row"><div><div className="eyebrow"><span className="eyebrow-line" /> CONTROL ROOM / 001</div><h1>Active loader</h1><p>Write the source that powers your public endpoint.</p></div><div className="editor-status"><span className="status-dot status-dot-static" /> {hasChanges ? 'Unsaved changes' : 'All changes deployed'}<span className="editor-status-divider" /> Updated {updatedLabel}</div></div><div className="editor-grid"><section className="editor-card"><div className="editor-card-header"><div className="editor-file"><span className="file-icon"><FileCode2 size={16} /></span><div><strong>loader.lua</strong><span>PUBLIC / ACTIVE</span></div></div><div className="editor-actions"><input ref={fileInputRef} type="file" accept=".lua,.txt,text/plain,application/octet-stream" style={{ display: 'none' }} onChange={(event) => { void onFilePick(event); }} /><button className="button button-quiet" onClick={() => fileInputRef.current?.click()} disabled={loading} type="button"><FolderOpen size={15} /> Files</button><button className="button button-danger" onClick={clearScript} disabled={saving || loading} type="button"><Trash2 size={15} /> Delete</button><button className="button button-primary" onClick={save} disabled={saving || loading || !hasChanges} type="button"><Save size={15} /> {saving ? 'Deploying...' : 'Save & deploy'}</button></div></div><div className="editor-body"><div className="line-numbers" aria-hidden="true">{Array.from({ length: Math.max(lineCount, 14) }, (_, index) => <span key={index}>{String(index + 1).padStart(2, '0')}</span>)}</div><textarea value={script} onChange={(event) => { setScript(event.target.value); setNotice(''); setError(''); }} spellCheck={false} aria-label="Lua script editor" disabled={loading} /></div><div className="editor-footer"><span><CircleDot size={13} /> {lineCount} {lineCount === 1 ? 'line' : 'lines'}</span><span>Lua / UTF-8</span></div></section><aside className="editor-sidebar"><div className="side-card live-card"><div className="side-card-top"><span className="side-card-label">DEPLOYMENT STATUS</span><span className="live-badge"><span className="status-dot status-dot-static" /> LIVE</span></div><h3>Public loader</h3><code>https://aeonx.bond/loader</code><div className="side-card-rule" /><a className="side-card-link" href="/loader" target="_blank" rel="noreferrer">Open endpoint <ArrowUpRight size={15} /></a></div><div className="side-card"><div className="side-card-label">QUICK ACCESS</div><div className="quick-row"><Terminal size={16} /><span>Loader line</span><CopyButton value={loaderSnippet} compact /></div><div className="quick-row"><Globe2 size={16} /><span>Public output</span><a href="/loader" target="_blank" rel="noreferrer" className="quick-link">View <ArrowUpRight size={14} /></a></div></div><div className="side-note"><Sparkles size={15} /><p>Changes are public immediately after a successful deploy. Keep secrets out of the client-side script.</p></div></aside></div>{(notice || error) && <div className={'editor-notice ' + (error ? 'editor-notice-error' : '')}>{error || notice}</div>}</main></div>;
}

function LoaderEndpoint() {
  const [script, setScript] = useState(''); const [loading, setLoading] = useState(true); const [error, setError] = useState(false);
  useEffect(() => { let mounted = true; void (async () => { const { data, error: loadError } = await supabase.from('silo_loader').select('script_content').eq('id', 1).maybeSingle(); if (!mounted) return; if (loadError || !data) setError(true); else setScript(data.script_content); setLoading(false); })(); return () => { mounted = false; }; }, []);
  if (loading) return <div className="endpoint-screen"><span className="loading-bar" /></div>;
  if (error) return <div className="endpoint-screen endpoint-error"><span>-- AEONX loader unavailable</span></div>;
  return <pre className="endpoint-output">{script}</pre>;
}

function App() { const path = window.location.pathname.replace(/\/$/, '') || '/'; if (path === '/admin') return <AdminPage />; if (path === '/loader') return <LoaderEndpoint />; return <LandingPage />; }
export default App;
