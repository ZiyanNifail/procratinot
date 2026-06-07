import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAssignments } from '../../hooks/useAssignments';
import { useTasks } from '../../hooks/useTasks';
import { ProgressRing } from '../../components/ProgressRing';
import { UrgencyPill } from '../../components/Pill';
import { Avatar } from '../../components/Avatar';

export function TaskBoard() {
  const { groupId, assignmentId } = useParams();
  const navigate = useNavigate();
  const { assignments } = useAssignments(groupId);
  const activeAssignment = assignments.find((a) => a.id === assignmentId) ?? assignments[0];
  const { tasks } = useTasks(activeAssignment?.id);

  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  if (!activeAssignment) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: 13, fontStyle: 'italic' }}>
        Select an assignment to see the task board.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div className="ss-micro">Active assignment</div>
        <div className="ss-h2" style={{ marginTop: 4 }}>{activeAssignment.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <UrgencyPill urgency={activeAssignment.urgency} />
          <span className="ss-caption">{activeAssignment.dueIn} · {activeAssignment.marks} marks</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12 }}>
        <ProgressRing value={activeAssignment.progress} size={48} stroke={5} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{completedCount} of {tasks.length} tasks complete</div>
          <div className="ss-caption" style={{ fontSize: 11 }}>
            {tasks.filter((t) => t.status === 'progress').length} in progress
          </div>
        </div>
      </div>

      {tasks.length > 0 && (
        <div>
          <div className="ss-micro" style={{ marginBottom: 8 }}>Task board</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {tasks.map((t) => (
              <div key={t.id} className="row-hover" onClick={() => navigate(`/tasks/${t.id}`)}
                style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10, cursor: 'pointer' }}>
                {t.assignee_id && <Avatar id={t.assignee_id} size="sm" />}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</div>
                  <div className="ss-caption" style={{ fontSize: 11 }}>{t.marks} marks</div>
                </div>
                <span className={`dot dot--${t.status}`} title={t.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      <button className="btn btn--ghost" style={{ marginTop: 4, gap: 6 }} onClick={() => navigate(`/groups/${groupId}/assignments/${activeAssignment.id}`)}>
        Open assignment <ArrowRight size={14} strokeWidth={1.6} />
      </button>
    </div>
  );
}
