import { useState, useRef, useEffect } from 'react';
import { X, Search, UserPlus, Check } from 'lucide-react';
import type { Profile } from '../../types';
import { Avatar } from '../../components/Avatar';

interface InviteModalProps {
  onInvite: (email: string) => Promise<Profile | null>;
  onClose: () => void;
  groupName: string;
}

type State = 'idle' | 'searching' | 'success' | 'error';

export function InviteModal({ onInvite, onClose, groupName }: InviteModalProps) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<State>('idle');
  const [invited, setInvited] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState('searching');
    setError('');
    try {
      const profile = await onInvite(email);
      setInvited(profile);
      setState('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setState('error');
    }
  }

  function handleReset() {
    setEmail('');
    setError('');
    setState('idle');
    setInvited(null);
    inputRef.current?.focus();
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 200, padding: 24,
    }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="game-panel" style={{
        width: '100%', maxWidth: 420,
        padding: '28px 28px 24px',
        display: 'flex', flexDirection: 'column', gap: 20,
        boxShadow: '0 0 0 1px rgba(212,175,55,0.3), 0 24px 64px rgba(0,0,0,0.5)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div className="game-banner" style={{ fontSize: 18 }}>Invite to guild</div>
            <div className="ss-caption" style={{ marginTop: 4 }}>{groupName}</div>
          </div>
          <button className="btn btn--icon btn--ghost" onClick={onClose}>
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Success state */}
        {state === 'success' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '16px 18px', borderRadius: 12,
              background: 'rgba(111,181,142,0.1)', border: '1px solid rgba(111,181,142,0.3)',
            }}>
              {invited && <Avatar profile={invited} size="lg" />}
              <div>
                <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>
                  {invited?.name ?? email}
                </div>
                <div className="ss-caption" style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 16, height: 16, borderRadius: 8, background: 'var(--status-completed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={10} strokeWidth={2.8} color="#fff" />
                  </div>
                  Invitation sent — they'll get an email to accept
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn" style={{ flex: 1 }} onClick={handleReset}>
                Invite another
              </button>
              <button className="btn btn--game" style={{ flex: 1 }} onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Search form */
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 8, color: 'var(--text-secondary)' }}>
                Member's email address
              </label>
              <div style={{ position: 'relative' }}>
                <Search size={16} strokeWidth={1.6} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  ref={inputRef}
                  className="input"
                  type="email"
                  placeholder="teammate@university.edu"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle'); setError(''); }}
                  disabled={state === 'searching'}
                  style={{ paddingLeft: 40, background: 'rgba(255,235,180,0.06)', borderColor: 'rgba(212,175,55,0.3)' }}
                />
              </div>
              {error && (
                <div style={{ marginTop: 8, fontSize: 13, color: 'var(--urgency-high)', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <span>⚠</span> {error}
                </div>
              )}
              <div className="ss-caption" style={{ marginTop: 8, fontSize: 12 }}>
                The person must already have a ProcrastiNot account.
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--game"
              style={{ width: '100%', height: 44, gap: 8 }}
              disabled={!email.trim() || state === 'searching'}
            >
              <UserPlus size={16} strokeWidth={1.6} />
              {state === 'searching' ? 'Looking up…' : 'Find & invite'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
