import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useGroups } from '../../hooks/useGroups';
import { useAuth } from '../../hooks/useAuth';

const PRESET_COLORS = ['#4F6B8F', '#8C6B4F', '#6B8C4F', '#8F4F6B', '#4F8C8C', '#7A6BAF'];

export function CreateGroupModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { createGroup } = useGroups();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !course.trim()) { setError('Name and course are required'); return; }
    if (!user) { setError('Not signed in'); return; }
    setBusy(true); setError('');
    try {
      const group = await createGroup(name.trim(), course.trim(), color, user.id);
      onClose();
      navigate(`/groups/${group.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create group');
      setBusy(false);
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(20,20,25,0.4)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="glass" style={{ width: 420, padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="ss-h2">Create group</div>
            <div className="ss-caption" style={{ marginTop: 2 }}>Start a new study group</div>
          </div>
          <button className="btn btn--icon btn--ghost" onClick={onClose}><X size={18} strokeWidth={1.6} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Group name</label>
            <input
              className="input"
              placeholder="e.g. CS 401 — OS Squad"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
              autoFocus
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Course code</label>
            <input
              className="input"
              placeholder="e.g. CS 401"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              disabled={busy}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Color</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: 28, height: 28, borderRadius: 8, background: c, border: 'none', cursor: 'pointer',
                    outline: color === c ? `2px solid ${c}` : 'none',
                    outlineOffset: 2,
                    boxShadow: color === c ? '0 0 0 3px var(--accent-tint)' : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: color, flexShrink: 0 }} />
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>{name || 'Group name'}</div>
            {course && <div className="ss-caption" style={{ fontSize: 12 }}>· {course}</div>}
          </div>

          {error && <div style={{ fontSize: 13, color: 'var(--urgency-high)' }}>{error}</div>}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={busy || !name || !course}>
              {busy ? 'Creating…' : 'Create group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
