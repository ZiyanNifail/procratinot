import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Task, TaskStatus, TaskApproval } from '../types';

export function useTasks(assignmentId: string | undefined) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!assignmentId) { setTasks([]); return; }
    setLoading(true);
    const { data, error: err } = await supabase
      .from('tasks')
      .select('*')
      .eq('assignment_id', assignmentId)
      .order('created_at', { ascending: true });

    if (err) { setError(err.message); }
    else {
      setTasks(
        (data ?? []).map((row: Record<string, unknown>): Task => ({
          id: row.id as string,
          assignment_id: row.assignment_id as string,
          title: row.title as string,
          description: row.description as string | undefined,
          assignee_id: row.assignee_id as string | undefined,
          marks: row.marks as number,
          due_date: row.due_date as string | undefined,
          status: (row.status as TaskStatus) ?? 'notread',
          doc_url: row.doc_url as string | undefined,
          created_at: row.created_at as string | undefined,
        }))
      );
    }
    setLoading(false);
  }, [assignmentId]);

  useEffect(() => { fetch(); }, [fetch]);

  async function updateStatus(taskId: string, status: TaskStatus) {
    await supabase.from('tasks').update({ status }).eq('id', taskId);
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status } : t));
  }

  async function createTasks(
    rows: Array<{ title: string; assignee_id: string; marks: number; description?: string }>
  ): Promise<Task[]> {
    if (!assignmentId) return [];
    const { data, error: err } = await supabase
      .from('tasks')
      .insert(rows.map((r) => ({ ...r, assignment_id: assignmentId, status: 'notread' })))
      .select();
    if (err || !data) return [];
    await fetch();
    return (data as Record<string, unknown>[]).map((row): Task => ({
      id: row.id as string,
      assignment_id: assignmentId,
      title: row.title as string,
      description: row.description as string | undefined,
      assignee_id: row.assignee_id as string | undefined,
      marks: row.marks as number,
      status: 'notread',
    }));
  }

  async function getApprovals(taskId: string): Promise<TaskApproval[]> {
    const { data } = await supabase
      .from('task_approvals')
      .select('*')
      .eq('task_id', taskId);
    return (data ?? []) as TaskApproval[];
  }

  async function upsertApproval(taskId: string, approverId: string, approved: boolean, comment?: string) {
    await supabase.from('task_approvals').upsert({ task_id: taskId, approver_id: approverId, approved, comment });
  }

  return { tasks, loading, error, refetch: fetch, updateStatus, createTasks, getApprovals, upsertApproval };
}
