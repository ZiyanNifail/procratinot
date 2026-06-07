import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, ChevronRight, Trash2, Check } from 'lucide-react';
import { useClanQuests } from '../../hooks/useClanQuests';
import type { ClanQuest, QuestStatus } from '../../hooks/useClanQuests';

const COLUMNS: { id: QuestStatus; label: string; emoji: string; next?: QuestStatus }[] = [
  { id: 'active',    label: 'Active Quests',     emoji: '⚔️',  next: 'progress' },
  { id: 'progress',  label: 'In Progress',        emoji: '🔥',  next: 'completed' },
  { id: 'completed', label: 'Completed Quests',   emoji: '✅' },
];

function QuestCard({ quest, onAdvance, onDelete }: {
  quest: ClanQuest;
  onAdvance?: () => void;
  onDelete: () => void;
}) {
  return (
    <div style={{
      padding: '10px 12px', borderRadius: 10,
      background: quest.status === 'completed'
        ? 'rgba(111,181,142,0.08)'
        : 'rgba(255,235,180,0.05)',
      border: `1px solid ${quest.status === 'completed' ? 'rgba(111,181,142,0.25)' : 'rgba(212,175,55,0.15)'}`,
      display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 600,
            textDecoration: quest.status === 'completed' ? 'line-through' : 'none',
            color: quest.status === 'completed' ? 'var(--text-muted)' : 'var(--text-primary)',
          }}>
            {quest.title}
          </div>
          {quest.description && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.4 }}>
              {quest.description}
            </div>
          )}
        </div>
        <button
          onClick={onDelete}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2, display: 'flex', flexShrink: 0 }}
        >
          <Trash2 size={12} strokeWidth={1.6} />
        </button>
      </div>
      {onAdvance && (
        <button
          onClick={onAdvance}
          style={{
            alignSelf: 'flex-end', display: 'flex', alignItems: 'center', gap: 4,
            background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.25)',
            borderRadius: 6, padding: '3px 8px', cursor: 'pointer',
            fontSize: 11, fontWeight: 600, color: 'var(--game-gold)',
          }}
        >
          {quest.status === 'active' ? 'Start' : 'Complete'}
          {quest.status === 'progress' ? <Check size={11} strokeWidth={2.4} /> : <ChevronRight size={11} strokeWidth={2} />}
        </button>
      )}
    </div>
  );
}

function NewQuestForm({ onAdd }: { onAdd: (title: string, desc: string) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), desc.trim());
    setTitle(''); setDesc(''); setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6, width: '100%',
          padding: '7px 10px', borderRadius: 8, cursor: 'pointer',
          background: 'none', border: '1px dashed rgba(212,175,55,0.2)',
          fontSize: 12, color: 'var(--text-muted)', fontWeight: 500,
        }}
      >
        <Plus size={13} strokeWidth={2} /> New quest
      </button>
    );
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <input
        autoFocus
        className="input"
        placeholder="Quest title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ height: 34, fontSize: 13, background: 'rgba(255,235,180,0.05)', borderColor: 'rgba(212,175,55,0.3)' }}
      />
      <input
        className="input"
        placeholder="Description (optional)"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        style={{ height: 30, fontSize: 12, background: 'rgba(255,235,180,0.05)', borderColor: 'rgba(212,175,55,0.2)' }}
      />
      <div style={{ display: 'flex', gap: 6 }}>
        <button type="submit" className="btn btn--game btn--sm" style={{ flex: 1, height: 30, fontSize: 12 }} disabled={!title.trim()}>Add</button>
        <button type="button" className="btn btn--sm" style={{ height: 30, fontSize: 12 }} onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

export function QuestsKanban() {
  const { groupId } = useParams();
  const { quests, loading, createQuest, updateStatus, deleteQuest } = useClanQuests(groupId);

  if (loading) {
    return <div style={{ padding: 16, color: 'var(--text-muted)', fontSize: 13 }}>Loading quests…</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="ss-micro">Clan Quests</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {COLUMNS.map((col, idx) => {
          const colQuests = quests.filter((q) => q.status === col.id);
          const isCompleted = col.id === 'completed';
          return (
            <div key={col.id}>
              {idx > 0 && <div style={{ height: 1, background: 'rgba(212,175,55,0.12)', margin: '8px 0' }} />}

              {/* Section header */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '5px 8px', marginBottom: 6,
                background: isCompleted ? 'rgba(111,181,142,0.07)' : 'rgba(255,235,180,0.04)',
                border: `1px solid ${isCompleted ? 'rgba(111,181,142,0.18)' : 'rgba(212,175,55,0.13)'}`,
              }}>
                <span style={{ fontSize: 12 }}>{col.emoji}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', flex: 1 }}>
                  {col.label}
                </span>
                <span className="lvl-badge" style={{ fontSize: 8 }}>{colQuests.length}</span>
              </div>

              {/* Quest cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {colQuests.map((q) => (
                  <QuestCard
                    key={q.id}
                    quest={q}
                    onAdvance={col.next ? () => updateStatus(q.id, col.next!) : undefined}
                    onDelete={() => deleteQuest(q.id)}
                  />
                ))}
              </div>

              {col.id === 'active' && (
                <div style={{ marginTop: 5 }}>
                  <NewQuestForm onAdd={(title, desc) => createQuest(title, desc)} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
