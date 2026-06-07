import { useNavigate } from 'react-router-dom';
import type { Assignment } from '../../types';
import { ProgressRing } from '../../components/ProgressRing';
import { UrgencyPill } from '../../components/Pill';

export function AssignmentCard({ a, groupName }: { a: Assignment; groupName?: string }) {
  const navigate = useNavigate();
  return (
    <div
      className="card row-hover"
      style={{ cursor: 'pointer', display: 'flex', gap: 16, alignItems: 'center' }}
      onClick={() => navigate(`/groups/${a.group_id}/assignments/${a.id}`)}
    >
      <ProgressRing value={a.progress} size={52} stroke={5} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          {groupName && <div className="ss-micro">{groupName}</div>}
          <UrgencyPill urgency={a.urgency} />
        </div>
        <div style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
        <div className="ss-caption" style={{ marginTop: 2 }}>
          {a.dueDisplay ?? 'No due date'} · {a.dueIn} · {a.marks} marks
        </div>
      </div>
    </div>
  );
}
