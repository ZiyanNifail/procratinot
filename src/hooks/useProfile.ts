import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data as Profile);
    setLoading(false);
  }, [userId]);

  async function update(updates: Partial<Pick<Profile, 'name' | 'initials' | 'color' | 'skills' | 'avatar_url'>>) {
    if (!userId) return;
    const { data } = await supabase.from('profiles').update(updates).eq('id', userId).select().single();
    if (data) setProfile(data as Profile);
  }

  async function uploadAvatar(file: File): Promise<string> {
    if (!userId) throw new Error('Not signed in');
    const ext = file.name.split('.').pop() ?? 'jpg';
    const path = `${userId}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type });
    if (uploadErr) throw new Error(uploadErr.message);
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
    await update({ avatar_url: publicUrl });
    return publicUrl;
  }

  return { profile, loading, fetch, update, uploadAvatar };
}
