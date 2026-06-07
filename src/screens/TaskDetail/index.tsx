import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { X, Link, MoreHorizontal, FileText } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useGroupMembers } from '../../hooks/useGroupMembers';
import { useMember, MembersProvider } from '../../contexts/MembersContext';
import { Avatar } from '../../components/Avatar';
import { StatusControl } from './StatusControl';
import { PomodoroWidget } from './PomodoroWidget';
import { ApprovalWidget } from './ApprovalWidget';
import { CommentThread } from './CommentThread';
import type { Task, TaskStatus } from '../../types';
import { formatDueDate } from '../../types';
import { supabase } from '../../lib/supabase';

function useTask(taskId: string | undefined) {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!taskId) return;
    supabase.from('tasks').select('*').eq('id', taskId).single().then(({ data }) => {
      setTask(data as Task | null);
      setLoading(false);
    });
  }, [taskId]);

  return { task, loading };
}

function useGroupIdFromAssignment(assignmentId: string | undefined) {
  const [groupId, setGroupId] = useState<string | undefined>();
  useEffect(() => {
    if (!assignmentId) return;
    supabase.from('assignments').select('group_id').eq('id', assignmentId).single()
      .then(({ data }) => { if (data) setGroupId((data as { group_id: string }).group_id); });
  }, [assignmentId]);
  return groupId;
}

function TaskDetailBody({ task, compact = false }: { task: Task; compact?: boolean }) {
  const assignee = useMember(task.assignee_id);
  const [status, setStatus] = useState<TaskStatus>(task.status);

  return (
    <>
      <div style={{ padding: compact ? '20px 20px 12px' : '24px 24px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span className="ss-micro">Task</span>
        </div>
        <div className="ss-h1">{task.title}</div>
      </div>

      <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 32 }}>
        {/* Meta row */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', paddingBottom: 18, borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar profile={assignee} size="sm" presence />
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{assignee.name}</div>
              <div className="ss-caption" style={{ fontSize: 11 }}>Assignee</div>
            </div>
          </div>
          <div className="div" style={{ width: 1, height: 32 }} />
          <div>
            <div className="ss-caption" style={{ fontSize: 11 }}>Due</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
              {task.due_date ? formatDueDate(task.due_date) : 'No due date'}
            </div>
          </div>
          <div>
            <div className="ss-caption" style={{ fontSize: 11 }}>Marks</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{task.marks}</div>
          </div>
          <div style={{ flex: 1 }} />
          {task.doc_url && (
            <a href={task.doc_url} target="_blank" rel="noreferrer" className="btn" style={{ gap: 8, textDecoration: 'none' }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: 'var(--accent-tint)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={11} strokeWidth={1.6} />
              </div>
              Open Google Doc
              <Link size={12} strokeWidth={1.6} />
            </a>
          )}
        </div>

        {task.description && (
          <div>
            <div className="ss-micro" style={{ marginBottom: 6 }}>Description</div>
            <div className="ss-body" style={{ color: 'var(--text-secondary)' }}>{task.description}</div>
          </div>
        )}

        <div>
          <div className="ss-micro" style={{ marginBottom: 8 }}>Status</div>
          <StatusControl current={status} taskId={task.id} assignmentId={task.assignment_id} onChange={setStatus} />
        </div>

        <div>
          <div className="ss-micro" style={{ marginBottom: 8 }}>Focus session</div>
          <PomodoroWidget />
        </div>

        <ApprovalWidget taskId={task.id} assignmentId={task.assignment_id} />
        <CommentThread taskId={task.id} />
      </div>
    </>
  );
}

export default function TaskDetailScreen() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { task, loading } = useTask(taskId);
  const groupId = useGroupIdFromAssignment(task?.assignment_id);
  const { members, membersMap } = useGroupMembers(groupId);

  if (loading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        Loading task…
      </div>
    );
  }

  if (!task) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        Task not found.
      </div>
    );
  }

  if (isMobile) {
    return (
      <MembersProvider members={members} membersMap={membersMap}>
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(20,20,25,0.35)', backdropFilter: 'blur(2px)', zIndex: 1 }} />
          <div className="glass" style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 2,
            height: '88%', borderRadius: '20px 20px 0 0',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            boxShadow: '0 -16px 48px rgba(0,0,0,0.22)',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 0 0', flexShrink: 0 }}>
              <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--border)' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px 12px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
              <div className="ss-caption" style={{ fontSize: 12, fontWeight: 600 }}>Task detail</div>
              <button className="btn btn--icon btn--ghost" onClick={() => navigate(-1)}><X size={16} strokeWidth={1.6} /></button>
            </div>
            <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto' }}>
              <TaskDetailBody task={task} compact />
            </div>
          </div>
        </div>
      </MembersProvider>
    );
  }

  return (
    <MembersProvider members={members} membersMap={membersMap}>
      <div style={{ position: 'relative', flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(20,20,25,0.25)', backdropFilter: 'blur(2px)', zIndex: 1 }} />
        <div className="glass" style={{
          position: 'absolute', top: 24, bottom: 24, right: 24, width: 520, zIndex: 2,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            <div className="ss-caption" style={{ fontSize: 12, fontWeight: 600 }}>Task detail</div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="btn btn--icon btn--ghost"><Link size={16} strokeWidth={1.6} /></button>
              <button className="btn btn--icon btn--ghost"><MoreHorizontal size={16} strokeWidth={1.6} /></button>
              <button className="btn btn--icon btn--ghost" onClick={() => navigate(-1)}><X size={16} strokeWidth={1.6} /></button>
            </div>
          </div>
          <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto' }}>
            <TaskDetailBody task={task} />
          </div>
        </div>
      </div>
    </MembersProvider>
  );
}
