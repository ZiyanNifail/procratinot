import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export type QuestStatus = 'active' | 'progress' | 'completed';

export interface ClanQuest {
  id: string;
  group_id: string;
  title: string;
  description?: string;
  status: QuestStatus;
  created_by?: string;
  created_at: string;
}

export function useClanQuests(groupId: string | undefined) {
  const [quests, setQuests] = useState<ClanQuest[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!groupId) return;
    setLoading(true);
    const { data } = await supabase
      .from('clan_quests')
      .select('*')
      .eq('group_id', groupId)
      .order('created_at', { ascending: true });
    setQuests((data ?? []) as ClanQuest[]);
    setLoading(false);
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  async function createQuest(title: string, description?: string) {
    if (!groupId || !title.trim()) return;
    const { data } = await supabase
      .from('clan_quests')
      .insert({ group_id: groupId, title: title.trim(), description: description?.trim() || null })
      .select()
      .single();
    if (data) setQuests((prev) => [...prev, data as ClanQuest]);
  }

  async function updateStatus(questId: string, status: QuestStatus) {
    setQuests((prev) => prev.map((q) => q.id === questId ? { ...q, status } : q));
    await supabase.from('clan_quests').update({ status }).eq('id', questId);
  }

  async function deleteQuest(questId: string) {
    setQuests((prev) => prev.filter((q) => q.id !== questId));
    await supabase.from('clan_quests').delete().eq('id', questId);
  }

  return { quests, loading, createQuest, updateStatus, deleteQuest };
}
