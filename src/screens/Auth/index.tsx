import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Eye, EyeOff } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useIsMobile } from '../../hooks/useIsMobile';
import { signInWithGoogle, signInWithPassword, signUpWithEmail } from '../../services/auth';

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M21 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.1c-.2 1.2-.9 2.2-2 2.9v2.4h3.2c1.9-1.7 2.9-4.2 2.9-7.1zM12 22c2.7 0 5-.9 6.7-2.4l-3.2-2.4c-.9.6-2 1-3.5 1-2.7 0-5-1.8-5.8-4.3H3v2.5C4.7 19.6 8.1 22 12 22zM6.2 13.9c-.2-.6-.3-1.3-.3-1.9s.1-1.3.3-1.9V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.2-2.5zM12 5.8c1.5 0 2.9.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.7 4.4 3 7.6l3.2 2.5C7 7.6 9.3 5.8 12 5.8z" />
    </svg>
  );
}

type AuthTab = 'signin' | 'signup' | 'confirm';

export default function AuthScreen() {
  const { theme, toggle } = useTheme();
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmedEmail, setConfirmedEmail] = useState('');

  useEffect(() => {
    if (!loading && isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, loading, navigate]);

  function resetForm() {
    setError(''); setSuccess('');
  }

  async function handleGoogle() {
    setBusy(true); setError('');
    try { await signInWithGoogle(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Google sign-in failed'); setBusy(false); }
  }

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return;
    setBusy(true); setError('');
    try {
      await signInWithPassword(email, password);
      // onAuthStateChange will redirect
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign in failed');
      setBusy(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !password) { setError('All fields are required'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setBusy(true); setError('');
    try {
      const data = await signUpWithEmail(email, password, name);
      // Supabase returns identities:[] when the email is already registered
      if (data?.user?.identities?.length === 0) {
        setError('Email already registered — sign in instead.');
        setTab('signin');
        return;
      }
      setConfirmedEmail(email);
      setTab('confirm');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return null;

  return (
    <div style={{
      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: isMobile ? 24 : 48, position: 'relative', overflow: 'hidden',
    }}>
      {/* Decorative cards */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.5, pointerEvents: 'none' }}>
        <div className="glass" style={{ position: 'absolute', top: 80,  left: 120,  width: 260, height: 100, transform: 'rotate(-4deg)' }} />
        <div className="glass" style={{ position: 'absolute', top: 240, left: 60,   width: 220, height: 140, transform: 'rotate(3deg)' }} />
        <div className="glass" style={{ position: 'absolute', bottom: 80,  right: 100, width: 280, height: 160, transform: 'rotate(-5deg)' }} />
        <div className="glass" style={{ position: 'absolute', top: 180,  right: 150, width: 200, height: 90,  transform: 'rotate(6deg)' }} />
        <div className="glass" style={{ position: 'absolute', bottom: 220, left: 200, width: 180, height: 110, transform: 'rotate(-2deg)' }} />
      </div>

      {/* Theme toggle */}
      <div style={{ position: 'absolute', top: 24, right: 24, zIndex: 2 }}>
        <button className="btn btn--icon btn--ghost" onClick={toggle}>
          {theme === 'game' ? <Sun size={18} strokeWidth={1.6} /> : <Moon size={18} strokeWidth={1.6} />}
        </button>
      </div>

      {/* Card */}
      <div className="glass" style={{
        width: isMobile ? '100%' : 460,
        padding: isMobile ? '32px 24px' : '44px 44px 36px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20,
        position: 'relative', zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em' }} className="game-banner">ProcrastiNot</div>

        {/* Headline */}
        <div style={{ textAlign: 'center' }}>
          <div className="ss-display" style={{ fontSize: isMobile ? 24 : 28, marginBottom: 6 }}>Group work, finished.</div>
          <div className="ss-caption" style={{ color: 'var(--text-secondary)' }}>
            {tab === 'signup'
              ? 'Create an account to get started.'
              : 'Sign in to your ProcrastiNot account.'
            }
          </div>
        </div>

        {/* ── Email confirm view ─────────────────────────────── */}
        {tab === 'confirm' && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 40 }}>✉️</div>
            <div className="game-banner" style={{ fontSize: 13 }}>CHECK YOUR EMAIL</div>
            <div className="ss-caption" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              We sent a confirmation link to<br />
              <strong style={{ color: 'var(--text-primary)' }}>{confirmedEmail}</strong><br />
              Click it to activate your account, then sign in.
            </div>
            <div style={{ width: '100%', height: 1, background: 'var(--border)' }} />
            <button
              className="btn btn--game"
              style={{ width: '100%', height: 38, fontSize: 7 }}
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const { supabase: sb } = await import('../../lib/supabase');
                  await sb.auth.resend({ type: 'signup', email: confirmedEmail });
                  setSuccess('Confirmation email resent!');
                } catch {
                  setError('Failed to resend — try again in a minute.');
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? 'Sending…' : '↺ Resend confirmation email'}
            </button>
            {success && <div style={{ fontSize: 11, color: 'var(--status-completed)' }}>{success}</div>}
            {error   && <div style={{ fontSize: 11, color: 'var(--urgency-high)' }}>{error}</div>}
            <button
              className="btn btn--ghost"
              style={{ fontSize: 12, height: 32 }}
              onClick={() => { setTab('signin'); setError(''); setSuccess(''); }}
            >
              ← Back to sign in
            </button>
          </div>
        )}

        {/* Tab toggle */}
        {tab !== 'confirm' && (
        <div style={{ display: 'flex', gap: 4, padding: 4, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10, width: '100%' }}>
          {(['signin', 'signup'] as AuthTab[]).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); resetForm(); }}
              style={{
                flex: 1, padding: '8px 0', borderRadius: 7, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: tab === t ? 600 : 500,
                background: tab === t ? 'var(--bg-base)' : 'transparent',
                color: tab === t ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: tab === t ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              }}
            >
              {t === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          ))}
        </div>
        )} {/* end {tab !== 'confirm'} tab toggle */}

        {/* Google + email form — hidden on confirm view */}
        {tab !== 'confirm' && (<>
        <button
          className="btn"
          style={{ width: '100%', height: 44, gap: 12, background: 'var(--bg-surface)' }}
          onClick={handleGoogle}
          disabled={busy}
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
          <div className="div" /><div className="ss-caption" style={{ whiteSpace: 'nowrap' }}>or with email</div><div className="div" />
        </div>

        {tab === 'signup' ? (
          <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
            <input
              className="input"
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
              autoComplete="name"
            />
            <input
              className="input"
              type="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
              autoComplete="email"
            />
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={showPw ? 'text' : 'password'}
                placeholder="Password (min. 8 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                autoComplete="new-password"
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
              >
                {showPw ? <EyeOff size={16} strokeWidth={1.6} /> : <Eye size={16} strokeWidth={1.6} />}
              </button>
            </div>
            {error && <div style={{ fontSize: 13, color: 'var(--urgency-high)' }}>{error}</div>}
            <button className="btn btn--primary" style={{ width: '100%', height: 44, marginTop: 4 }} type="submit" disabled={busy || !name || !email || !password}>
              {busy ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
            <input
              className="input"
              type="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
              autoComplete="email"
            />
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={showPw ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                autoComplete="current-password"
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
              >
                {showPw ? <EyeOff size={16} strokeWidth={1.6} /> : <Eye size={16} strokeWidth={1.6} />}
              </button>
            </div>
            {error && <div style={{ fontSize: 13, color: 'var(--urgency-high)' }}>{error}</div>}
            <button className="btn btn--primary" style={{ width: '100%', height: 44, marginTop: 4 }} type="submit" disabled={busy || !email || !password}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}

        <div className="ss-caption" style={{ textAlign: 'center', maxWidth: 320, fontSize: 12 }}>
          By continuing you agree to the academic-integrity terms.
        </div>
        </>)} {/* end {tab !== 'confirm'} sign-in/up section */}
      </div>

      <div style={{ position: 'absolute', bottom: 24, left: 0, right: 0, textAlign: 'center' }} className="ss-caption">
        ProcrastiNot · for study groups everywhere
      </div>
    </div>
  );
}
