import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  text: string;
  created_at: string;
  profile?: Profile;
}

export function useComments(taskId: string | undefined) {
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!taskId) return;
    setLoading(true);
    const { data } = await supabase
      .from('task_comments')
      .select('*, profiles(id, name, initials, color, online, skills)')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });
    setComments((data ?? []) as TaskComment[]);
    setLoading(false);
  }, [taskId]);

  // Initial load
  useEffect(() => { load(); }, [load]);

  // Realtime subscription
  useEffect(() => {
    if (!taskId) return;
    const channel = supabase
      .channel(`comments:${taskId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'task_comments', filter: `task_id=eq.${taskId}` },
        async (payload) => {
          const row = payload.new as Record<string, unknown>;
          // fetch the sender's profile
          const { data: prof } = await supabase
            .from('profiles')
            .select('id, name, initials, color, online, skills')
            .eq('id', row.user_id)
            .maybeSingle();
          const comment: TaskComment = {
            id:         row.id as string,
            task_id:    taskId,
            user_id:    row.user_id as string,
            text:       row.text as string,
            created_at: row.created_at as string,
            profile:    prof ?? undefined,
          };
          setComments((prev) => [...prev, comment]);
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [taskId]);

  async function addComment(userId: string, text: string) {
    if (!taskId || !text.trim()) return;
    await supabase
      .from('task_comments')
      .insert({ task_id: taskId, user_id: userId, text: text.trim() });
    // Realtime will add it to state
  }

  return { comments, loading, addComment };
}
