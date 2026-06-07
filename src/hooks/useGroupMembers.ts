import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

export function useGroupMembers(groupId: string | undefined) {
  const [members, setMembers] = useState<Profile[]>([]);
  const [membersMap, setMembersMap] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    if (!groupId) return;
    setLoading(true);
    const { data } = await supabase
      .from('group_members')
      .select('profiles(*)')
      .eq('group_id', groupId);

    const profiles = ((data ?? []) as unknown as { profiles: Profile }[])
      .map((row) => row.profiles)
      .filter(Boolean);

    setMembers(profiles);
    setMembersMap(Object.fromEntries(profiles.map((p) => [p.id, p])));
    setLoading(false);
  }, [groupId]);

  useEffect(() => { fetch(); }, [fetch]);

  /**
   * Send an invite link to an email address.
   * Creates a group_invites row and emails a token link — does NOT add to group_members directly.
   * The invitee accepts via the /invite/:token page.
   */
  async function inviteMember(email: string, guildName = 'your guild'): Promise<Profile | null> {
    if (!groupId) throw new Error('No group selected');

    const normalizedEmail = email.trim().toLowerCase();

    // 1. Look up profile (optional — invite works even for non-members)
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', normalizedEmail)
      .maybeSingle();
    const profile = profileData as Profile | null;

    // 2. Check if already a member
    if (profile && members.some((m) => m.id === profile.id)) {
      throw new Error(`${profile.name} is already in this guild.`);
    }

    // 3. Check for existing pending invite
    const { data: existing } = await supabase
      .from('group_invites')
      .select('id')
      .eq('group_id', groupId)
      .eq('invited_email', normalizedEmail)
      .eq('status', 'pending')
      .maybeSingle();
    if (existing) throw new Error(`An invite has already been sent to ${email}.`);

    // 4. Create invite row and get token
    const { data: inviterData } = await supabase.auth.getUser();
    const inviterId = inviterData.user?.id;
    if (!inviterId) throw new Error('Not signed in');

    const { data: invite, error: inviteErr } = await supabase
      .from('group_invites')
      .insert({ group_id: groupId, invited_email: normalizedEmail, invited_by: inviterId })
      .select('token')
      .single();
    if (inviteErr || !invite) throw new Error(inviteErr?.message ?? 'Failed to create invite');

    // 5. Fire invite email with link (non-blocking)
    const inviterName = members.find((m) => m.id === inviterId)?.name ?? 'A teammate';
    void supabase.functions.invoke('send-email', {
      body: {
        type: 'group_invite_link',
        inviteeEmail: normalizedEmail,
        inviteeName: profile?.name ?? normalizedEmail,
        guildName,
        inviterName,
        token: invite.token,
      },
    }).catch(() => {});

    return profile;
  }

  return { members, membersMap, loading, refetch: fetch, inviteMember };
}
