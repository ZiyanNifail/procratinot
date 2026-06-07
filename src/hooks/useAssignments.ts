import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Assignment, Urgency } from '../types';
import { formatDueDate, formatDueIn } from '../types';

export function useAssignments(groupId: string | undefined) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!groupId) { setAssignments([]); return; }
    setLoading(true);
    const { data, error: err } = await supabase
      .from('assignments')
      .select('*')
      .eq('group_id', groupId)
      .order('due_date', { ascending: true });

    if (err) { setError(err.message); }
    else {
      setAssignments(
        (data ?? []).map((row: Record<string, unknown>) => ({
          id: row.id as string,
          group_id: row.group_id as string,
          title: row.title as string,
          description: row.description as string | undefined,
          due_date: row.due_date as string | undefined,
          urgency: (row.urgency as Urgency) ?? 'mid',
          marks: row.marks as number,
          progress: row.progress as number,
          pdf_url: row.pdf_url as string | undefined,
          created_by: row.created_by as string | undefined,
          dueDisplay: row.due_date ? formatDueDate(row.due_date as string) : 'No due date',
          dueIn: row.due_date ? formatDueIn(row.due_date as string) : '',
        }) satisfies Assignment)
      );
    }
    setLoading(false);
  }, [groupId]);

  useEffect(() => { fetch(); }, [fetch]);

  async function createAssignment(
    fields: Pick<Assignment, 'title' | 'description' | 'due_date' | 'urgency' | 'marks'>,
    creatorId: string
  ): Promise<Assignment | null> {
    if (!groupId) return null;
    const { data, error: err } = await supabase
      .from('assignments')
      .insert({ ...fields, group_id: groupId, created_by: creatorId, progress: 0 })
      .select()
      .single();
    if (err || !data) {
      setError(err?.message ?? 'Failed to create assignment');
      return null;
    }
    await fetch();
    const row = data as Record<string, unknown>;
    const created: Assignment = {
      id: row.id as string,
      group_id: groupId,
      title: row.title as string,
      urgency: (row.urgency as Urgency) ?? 'mid',
      marks: row.marks as number,
      progress: 0,
      due_date: row.due_date as string | undefined,
      dueDisplay: row.due_date ? formatDueDate(row.due_date as string) : 'No due date',
      dueIn: row.due_date ? formatDueIn(row.due_date as string) : '',
    };

    // Fire email to group members (non-blocking — never throw on failure)
    void supabase.functions.invoke('send-email', {
      body: {
        type: 'assignment_created',
        groupId,
        assignmentTitle: created.title,
        dueDate: created.due_date,
        marks: created.marks,
        creatorId,
      },
    }).catch(() => { /* email failure is non-fatal */ });

    return created;
  }

  return { assignments, loading, error, refetch: fetch, createAssignment };
}
