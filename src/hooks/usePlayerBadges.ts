import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { EarnedBadge } from '../types';

export function usePlayerBadges(userId: string | undefined) {
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from('player_badges')
      .select('earned_at, badges(id, name, description, icon)')
      .eq('user_id', userId)
      .order('earned_at', { ascending: true });

    const rows = ((data ?? []) as unknown as { earned_at: string; badges: { id: string; name: string; description: string; icon: string } }[])
      .map((r) => ({ ...r.badges, earned_at: r.earned_at }));

    setBadges(rows);
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  return { badges, loading, reload: load };
}
