import { useNavigate, useParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useAssignments } from '../../hooks/useAssignments';
import { ProgressRing } from '../../components/ProgressRing';
import { UrgencyPill } from '../../components/Pill';

export function AssignmentsRail() {
  const { groupId, assignmentId } = useParams();
  const navigate = useNavigate();
  const { assignments, loading } = useAssignments(groupId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
        <div className="ss-micro">Assignments · {assignments.length}</div>
        <button
          className="btn btn--sm btn--primary"
          style={{ height: 28, padding: '0 10px', gap: 4 }}
          onClick={() => navigate(`/groups/${groupId}/assignments/new`)}
        >
          <Plus size={14} strokeWidth={2.4} /> New
        </button>
      </div>

      {loading && (
        <div style={{ padding: 12, fontSize: 13, color: 'var(--text-muted)' }}>Loading…</div>
      )}

      {!loading && assignments.length === 0 && (
        <div style={{ padding: 12, fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
          No assignments yet. Click + New to create one.
        </div>
      )}

      {assignments.map((a) => (
        <div
          key={a.id}
          className="row-hover"
          onClick={() => navigate(`/groups/${a.group_id}/assignments/${a.id}`)}
          style={{
            padding: 12, borderRadius: 12, cursor: 'pointer',
            background: a.id === assignmentId ? 'var(--accent-tint)' : 'transparent',
            border: `1px solid ${a.id === assignmentId ? 'color-mix(in oklab, var(--accent) 25%, transparent)' : 'transparent'}`,
            display: 'flex', flexDirection: 'column', gap: 8,
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <ProgressRing value={a.progress} size={36} stroke={4} label={false} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
              <div className="ss-caption" style={{ fontSize: 11 }}>{a.dueDisplay ?? 'No due date'} · {a.marks} marks</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <UrgencyPill urgency={a.urgency} />
          </div>
        </div>
      ))}
    </div>
  );
}
