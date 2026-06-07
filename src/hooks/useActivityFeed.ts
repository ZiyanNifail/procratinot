import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { calcLevel } from '../types';
import type { Profile } from '../types';

export interface ActivityEvent {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  created_at: string;
  profile?: Profile;
}

export interface MemberActivity {
  profile: Profile;
  level: number;
  xp: number;
  recentEvent?: ActivityEvent;
}

export function useActivityFeed(groupId: string | undefined) {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [roster, setRoster] = useState<MemberActivity[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!groupId) return;
    setLoading(true);

    // 1. Get all member IDs + profiles for this group
    const { data: memberRows } = await supabase
      .from('group_members')
      .select('profiles(id, name, initials, color, online, skills, email)')
      .eq('group_id', groupId);

    const profiles = ((memberRows ?? []) as unknown as { profiles: Profile }[])
      .map((r) => r.profiles)
      .filter(Boolean);

    const memberIds = profiles.map((p) => p.id);
    if (memberIds.length === 0) { setLoading(false); return; }

    // 2. Get recent XP log for these members
    const { data: logRows } = await supabase
      .from('xp_log')
      .select('id, user_id, amount, reason, created_at')
      .in('user_id', memberIds)
      .order('created_at', { ascending: false })
      .limit(30);

    const rawEvents = (logRows ?? []) as ActivityEvent[];

    // 3. Get XP totals for each member (to compute levels)
    const { data: statsRows } = await supabase
      .from('player_stats')
      .select('user_id, xp')
      .in('user_id', memberIds);

    const xpMap: Record<string, number> = {};
    ((statsRows ?? []) as { user_id: string; xp: number }[]).forEach((r) => {
      xpMap[r.user_id] = r.xp;
    });

    // 4. Build roster: one entry per member with their most recent event
    const profileMap = Object.fromEntries(profiles.map((p) => [p.id, p]));
    const rosterData: MemberActivity[] = profiles.map((p) => {
      const memberXp = xpMap[p.id] ?? 0;
      return {
        profile: p,
        xp: memberXp,
        level: calcLevel(memberXp),
        recentEvent: rawEvents.find((e) => e.user_id === p.id),
      };
    });

    // Attach profile to each event
    const eventsWithProfiles = rawEvents.map((e) => ({
      ...e,
      profile: profileMap[e.user_id],
    }));

    setRoster(rosterData);
    setEvents(eventsWithProfiles);
    setLoading(false);
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  return { events, roster, loading, refetch: load };
}
