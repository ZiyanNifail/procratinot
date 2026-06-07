import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { useMember } from '../../contexts/MembersContext';
import { useMembers } from '../../contexts/MembersContext';
import { useTasks } from '../../hooks/useTasks';
import { useAuth } from '../../hooks/useAuth';
import { useXP } from '../../contexts/XPContext';
import type { TaskApproval } from '../../types';
import { Avatar } from '../../components/Avatar';

function ApprovalRow({ approval }: { approval: TaskApproval }) {
  const member = useMember(approval.approver_id);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 }}>
      <Avatar profile={member} size="sm" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{member.name}</div>
        {approval.comment && <div className="ss-caption" style={{ fontSize: 11 }}>"{approval.comment}"</div>}
      </div>
      {approval.approved
        ? <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--status-completed)', fontSize: 12, fontWeight: 500 }}>
            <div style={{ width: 18, height: 18, borderRadius: 9, background: 'var(--status-completed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <Check size={11} strokeWidth={2.6} />
            </div>
            Approved
          </span>
        : <span className="ss-caption" style={{ fontSize: 12 }}>Pending</span>
      }
    </div>
  );
}

export function ApprovalWidget({ taskId, assignmentId }: { taskId: string; assignmentId: string }) {
  const { user } = useAuth();
  const { members } = useMembers();
  const { getApprovals, upsertApproval } = useTasks(assignmentId);
  const { awardXP } = useXP();
  const [approvals, setApprovals] = useState<TaskApproval[]>([]);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    getApprovals(taskId).then(setApprovals);
  }, [taskId]);

  // Build approval list from members (those not yet in approvals show as pending)
  const allApprovals: TaskApproval[] = members
    .filter((m) => m.id !== user?.id) // exclude self
    .map((m) => {
      const existing = approvals.find((a) => a.approver_id === m.id);
      return existing ?? { task_id: taskId, approver_id: m.id, approved: false };
    });

  const approvedCount = allApprovals.filter((a) => a.approved).length;
  const total = allApprovals.length;

  async function handleRequestCompletion() {
    if (!user) return;
    setRequesting(true);
    await upsertApproval(taskId, user.id, false, 'Completion requested');
    await awardXP(15, 'Requested peer approval');
    const fresh = await getApprovals(taskId);
    setApprovals(fresh);
    setRequesting(false);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div className="ss-micro">Peer approval</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            {approvedCount} of {total} teammates approved
          </div>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>🔒 Completion locked</div>
      </div>

      {allApprovals.length === 0 ? (
        <div className="ss-caption" style={{ fontStyle: 'italic' }}>No other group members found.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {allApprovals.map((a) => <ApprovalRow key={a.approver_id} approval={a} />)}
        </div>
      )}

      <button className="btn btn--primary" style={{ width: '100%', gap: 6 }} onClick={handleRequestCompletion} disabled={requesting}>
        <Check size={14} strokeWidth={2.4} /> {requesting ? 'Requesting…' : 'Request completion'}
      </button>
    </div>
  );
}
