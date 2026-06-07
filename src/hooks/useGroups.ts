import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Group } from '../types';

export function useGroups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('groups')
      .select('*, group_members(user_id)')
      .order('created_at', { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setGroups(
        (data ?? []).map((row: Record<string, unknown>) => {
          const members = (row.group_members as { user_id: string }[]) ?? [];
          return {
            id: row.id as string,
            name: row.name as string,
            course: row.course as string,
            color: row.color as string,
            created_by: row.created_by as string | undefined,
            memberIds: members.map((m) => m.user_id),
            memberCount: members.length,
          } satisfies Group;
        })
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  async function createGroup(name: string, course: string, color: string, creatorId: string): Promise<Group> {
    const { data: g, error: ge } = await supabase
      .from('groups')
      .insert({ name, course, color, created_by: creatorId })
      .select()
      .single();
    if (ge || !g) throw new Error(ge?.message ?? 'Insert returned no data');

    const { error: memberErr } = await supabase.from('group_members').insert({ group_id: g.id, user_id: creatorId });
    if (memberErr) throw new Error(`Group created but member insert failed: ${memberErr.message}`);
    await fetch();

    return {
      id: g.id as string,
      name: g.name as string,
      course: g.course as string,
      color: g.color as string,
      created_by: creatorId,
      memberIds: [creatorId],
      memberCount: 1,
    };
  }

  return { groups, loading, error, refetch: fetch, createGroup };
}
