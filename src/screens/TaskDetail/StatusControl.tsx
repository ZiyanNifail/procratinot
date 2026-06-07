import type { TaskStatus } from '../../types';
import { useTasks } from '../../hooks/useTasks';
import { useXP } from '../../contexts/XPContext';

const STATES: { id: TaskStatus; label: string; locked?: boolean }[] = [
  { id: 'notread',   label: 'Not read' },
  { id: 'progress',  label: 'In progress' },
  { id: 'completed', label: 'Completed', locked: true },
];

interface StatusControlProps {
  current: TaskStatus;
  taskId: string;
  assignmentId: string;
  onChange: (status: TaskStatus) => void;
}

export function StatusControl({ current, taskId, assignmentId, onChange }: StatusControlProps) {
  const { updateStatus } = useTasks(assignmentId);
  const { awardXP } = useXP();

  async function handleChange(newStatus: TaskStatus) {
    onChange(newStatus);
    await updateStatus(taskId, newStatus);
    if (newStatus === 'completed') {
      await awardXP(10, 'Task completed');
    }
  }

  return (
    <div style={{ display: 'flex', gap: 4, padding: 4, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 }}>
      {STATES.map((s) => {
        const isActive = s.id === current;
        return (
          <button
            key={s.id}
            onClick={() => { if (!s.locked) handleChange(s.id); }}
            style={{
              flex: 1, textAlign: 'center', padding: '8px 10px', borderRadius: 7,
              background: isActive ? 'var(--bg-base)' : 'transparent',
              color: isActive ? 'var(--text-primary)' : s.locked ? 'var(--text-muted)' : 'var(--text-secondary)',
              fontSize: 13, fontWeight: isActive ? 600 : 500,
              cursor: s.locked ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.04)' : 'none',
              border: 'none',
            }}
          >
            <span className={`dot dot--${s.id}`} />
            {s.label}
            {s.locked && <span style={{ fontSize: 10 }}>🔒</span>}
          </button>
        );
      })}
    </div>
  );
}
