import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { calcLevel, xpForLevel } from '../types';

export function usePlayerStats(userId: string | undefined) {
  const [xp, setXp] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from('player_stats')
      .select('xp')
      .eq('user_id', userId)
      .maybeSingle();

    if (!data) {
      await supabase.from('player_stats').insert({ user_id: userId, xp: 0 });
      setXp(0);
    } else {
      setXp((data as { xp: number }).xp);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  const level = calcLevel(xp);
  const currentLevelXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const xpInLevel = xp - currentLevelXp;
  const xpToNext = nextLevelXp - xp;
  const levelProgress = xpInLevel / (nextLevelXp - currentLevelXp);

  async function awardXP(amount: number, reason: string): Promise<{ didLevelUp: boolean; newLevel: number }> {
    if (!userId) return { didLevelUp: false, newLevel: level };
    const oldLevel = calcLevel(xp);
    const newXp = xp + amount;
    const newLevel = calcLevel(newXp);

    await supabase.from('xp_log').insert({ user_id: userId, amount, reason });
    await supabase
      .from('player_stats')
      .upsert({ user_id: userId, xp: newXp, updated_at: new Date().toISOString() });

    // ── Level-based badges ───────────────────────────────────────────────────
    if (newLevel >= 5) {
      await supabase.from('player_badges')
        .upsert({ user_id: userId, badge_id: 'lvl5' }, { onConflict: 'user_id,badge_id' });
    }
    if (newLevel >= 10) {
      await supabase.from('player_badges')
        .upsert({ user_id: userId, badge_id: 'lvl10' }, { onConflict: 'user_id,badge_id' });
    }

    // ── Task-count badges (only checked when a task is completed) ────────────
    if (reason === 'Task completed') {
      const { count } = await supabase
        .from('tasks')
        .select('id', { count: 'exact', head: true })
        .eq('assignee_id', userId)
        .eq('status', 'completed');

      const tasksDone = count ?? 0;
      if (tasksDone >= 1) {
        await supabase.from('player_badges')
          .upsert({ user_id: userId, badge_id: 'first_task' }, { onConflict: 'user_id,badge_id' });
      }
      if (tasksDone >= 10) {
        await supabase.from('player_badges')
          .upsert({ user_id: userId, badge_id: 'ten_tasks' }, { onConflict: 'user_id,badge_id' });
      }
    }

    setXp(newXp);
    return { didLevelUp: newLevel > oldLevel, newLevel };
  }

  return { xp, level, xpToNext, xpInLevel, levelProgress, loading, awardXP, reload: load };
}
