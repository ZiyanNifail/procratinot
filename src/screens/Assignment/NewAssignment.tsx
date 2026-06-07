import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useAssignments } from '../../hooks/useAssignments';
import { useAuth } from '../../hooks/useAuth';
import { Sidebar } from '../../components/Sidebar';
import { BottomTabs } from '../../components/BottomTabs';
import type { Urgency } from '../../types';

export default function NewAssignmentScreen() {
  const isMobile = useIsMobile();
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createAssignment } = useAssignments(groupId);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [marks, setMarks] = useState(100);
  const [urgency, setUrgency] = useState<Urgency>('mid');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    if (!user) { setError('Not signed in'); return; }
    setBusy(true); setError('');

    const assignment = await createAssignment(
      { title: title.trim(), description: description.trim() || undefined, due_date: dueDate || undefined, urgency, marks },
      user.id
    );

    if (!assignment) { setError('Failed to create assignment'); setBusy(false); return; }
    navigate(`/groups/${groupId}/assignments/${assignment.id}`);
  }

  const urgencyColors: Record<Urgency, string> = {
    low: 'var(--urgency-low)',
    mid: 'var(--urgency-mid)',
    high: 'var(--urgency-high)',
  };

  const form = (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 600 }}>
      <div className="glass" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="ss-micro">Assignment details</div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Title *</label>
          <input
            className="input"
            placeholder="e.g. Project 3 · Virtual Memory & Paging"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={busy}
            autoFocus
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Description</label>
          <textarea
            className="input"
            placeholder="What does this assignment cover?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={busy}
            rows={3}
            style={{ height: 'auto', paddingTop: 10, paddingBottom: 10, resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Due date</label>
            <input
              className="input"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              disabled={busy}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Total marks</label>
            <input
              className="input"
              type="number"
              min={1}
              value={marks}
              onChange={(e) => setMarks(Number(e.target.value))}
              disabled={busy}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Urgency</label>
          <div style={{ display: 'flex', gap: 6, padding: 4, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 }}>
            {(['low', 'mid', 'high'] as Urgency[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUrgency(u)}
                style={{
                  flex: 1, padding: '8px 0', borderRadius: 7, border: 'none', cursor: 'pointer',
                  background: urgency === u ? 'var(--bg-base)' : 'transparent',
                  color: urgency === u ? urgencyColors[u] : 'var(--text-secondary)',
                  fontWeight: urgency === u ? 600 : 500, fontSize: 13,
                  boxShadow: urgency === u ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  textTransform: 'capitalize',
                }}
              >
                {u === 'low' ? 'Low' : u === 'mid' ? 'Medium' : 'High'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div style={{ fontSize: 13, color: 'var(--urgency-high)' }}>{error}</div>}

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <button type="button" className="btn" onClick={() => navigate(-1)} disabled={busy}>Cancel</button>
        <button type="submit" className="btn btn--primary" disabled={busy || !title.trim()}>
          {busy ? 'Creating…' : 'Create assignment →'}
        </button>
      </div>
    </form>
  );

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', paddingBottom: 80 }}>
        <div className="glass" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none', flexShrink: 0 }}>
          <button className="btn btn--icon btn--ghost" onClick={() => navigate(-1)}><ArrowLeft size={16} strokeWidth={1.6} /></button>
          <div className="ss-h2">New assignment</div>
        </div>
        <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 24px' }}>
          {form}
        </div>
        <BottomTabs />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        <div className="glass" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn--icon btn--ghost" onClick={() => navigate(-1)}><ArrowLeft size={18} strokeWidth={1.6} /></button>
          <div>
            <div className="ss-caption" style={{ fontSize: 12 }}>Group Workspace</div>
            <div className="ss-h2">New assignment</div>
          </div>
        </div>
        <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: '0 4px 24px' }}>
          {form}
        </div>
      </main>
    </div>
  );
}
