import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, Check, Sparkles } from 'lucide-react';
import type { AISuggestion } from '../../types';
import { useMembers } from '../../contexts/MembersContext';
import { useTasks } from '../../hooks/useTasks';
import { useChat } from '../../hooks/useChat';
import { useAuth } from '../../hooks/useAuth';
import { useXP } from '../../contexts/XPContext';
import { createGoogleDocs } from '../../services/docs';

interface DelegationPanelProps {
  suggestions: AISuggestion[];
  totalMarks: number;
  assignmentId: string;
}

export function DelegationPanel({ suggestions, totalMarks, assignmentId }: DelegationPanelProps) {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const { members } = useMembers();
  const { user } = useAuth();
  const { createTasks } = useTasks(assignmentId);
  const { sendMessage } = useChat(groupId);
  const { awardXP } = useXP();

  const [allocations, setAllocations] = useState<Record<string, { assignee: string; marks: number }>>(
    Object.fromEntries(suggestions.map((s) => [s.id, { assignee: s.assignee, marks: s.marks }]))
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function openDoc(s: AISuggestion) {
    // Stash task info so the doc page can pre-fill the title
    localStorage.setItem(`taskdoc_${s.id}_meta`, JSON.stringify({ title: s.task, reason: s.reason }));
    navigate(`/task-doc/${s.id}`);
  }

  const allocated = Object.values(allocations).reduce((sum, a) => sum + a.marks, 0);
  const isBalanced = allocated === totalMarks;

  function updateMarks(id: string, marks: number) {
    setAllocations((prev) => ({ ...prev, [id]: { ...prev[id], marks } }));
  }

  function updateAssignee(id: string, assignee: string) {
    setAllocations((prev) => ({ ...prev, [id]: { ...prev[id], assignee } }));
  }

  async function handleConfirm() {
    if (!isBalanced) return;
    setBusy(true); setError('');
    try {
      // 1. Create tasks in DB
      const taskRows = suggestions.map((s) => ({
        title: s.task,
        assignee_id: allocations[s.id]?.assignee ?? s.assignee,
        marks: allocations[s.id]?.marks ?? s.marks,
        description: s.reason,
      }));
      const createdTasks = await createTasks(taskRows);

      // 2. Create Google Docs (mocked)
      const docs = await createGoogleDocs(createdTasks.map((t) => ({
        id: t.id,
        title: t.title,
        assignee: t.assignee_id ?? '',
      })));

      // 3. Post system message to chat
      if (user && groupId) {
        await sendMessage(user.id, `Delegation confirmed. ${docs.length} Google Docs created.`, 'system');
      }

      // 4. Award XP for delegating
      await awardXP(20, 'Assignment delegated');

      navigate(`/groups/${groupId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to confirm delegation');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="glass" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0, overflow: 'hidden' }}>
      <div>
        <div className="ss-micro">Delegation · uploader only</div>
        <div className="ss-h2" style={{ marginTop: 4 }}>Tasks → members</div>
      </div>

      <div className="ss-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {suggestions.map((s) => {
          const alloc = allocations[s.id] ?? { assignee: s.assignee, marks: s.marks };
          return (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <button
                  type="button"
                  onClick={() => openDoc(s)}
                  title="Open task document"
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', width: '100%' }}
                >
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 2 }}>{s.task}</div>
                </button>
              </div>
              {/* Member picker */}
              <div style={{ position: 'relative' }}>
                <select
                  value={alloc.assignee}
                  onChange={(e) => updateAssignee(s.id, e.target.value)}
                  disabled={busy}
                  style={{ appearance: 'none', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 999, padding: '4px 28px 4px 8px', fontSize: 12, fontWeight: 500, color: 'var(--text-primary)', cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.name.split(' ')[0]}</option>
                  ))}
                </select>
                <ChevronDown size={12} strokeWidth={1.6} color="var(--text-muted)" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              </div>
              {/* Marks */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 10px' }}>
                <input
                  type="number"
                  value={alloc.marks}
                  min={0}
                  max={totalMarks}
                  disabled={busy}
                  onChange={(e) => updateMarks(s.id, Number(e.target.value))}
                  style={{ width: 36, background: 'transparent', border: 'none', outline: 'none', font: 'inherit', fontSize: 13, fontWeight: 600, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}
                />
                <span className="ss-caption" style={{ fontSize: 11 }}>/ {totalMarks}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Totals */}
      <div style={{ padding: 12, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="ss-micro">Allocated</div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
            {allocated} <span className="ss-caption" style={{ fontSize: 13, fontWeight: 400 }}>/ {totalMarks}</span>
          </div>
        </div>
        {isBalanced
          ? <span className="pill pill--completed" style={{ gap: 4 }}><Check size={12} strokeWidth={2.4} /> Balanced</span>
          : <span className="pill pill--high">{allocated > totalMarks ? 'Over' : 'Under'} by {Math.abs(totalMarks - allocated)}</span>
        }
      </div>

      {error && <div style={{ fontSize: 13, color: 'var(--urgency-high)' }}>{error}</div>}

      <button
        className="btn btn--primary"
        style={{ width: '100%', height: 44, fontSize: 14, gap: 6 }}
        disabled={!isBalanced || busy || members.length === 0}
        onClick={handleConfirm}
      >
        <Sparkles size={16} strokeWidth={1.6} />
        {busy ? 'Creating…' : `Confirm delegation · create ${suggestions.length} Google Docs`}
      </button>

      {members.length === 0 && (
        <div className="ss-caption" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No group members found. Invite members first.
        </div>
      )}
    </div>
  );
}
