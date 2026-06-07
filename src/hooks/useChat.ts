import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { ChatMessage } from '../types';

export function useChat(groupId: string | undefined) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    if (!groupId) return;
    setLoading(true);
    const { data } = await supabase
      .from('chat_messages')
      .select('*, profiles(id, name, initials, color, online, skills)')
      .eq('group_id', groupId)
      .order('created_at', { ascending: true })
      .limit(200);

    setMessages((data ?? []) as ChatMessage[]);
    setLoading(false);
  }, [groupId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  useEffect(() => {
    if (!groupId) return;

    const channel = supabase
      .channel(`chat:${groupId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `group_id=eq.${groupId}` },
        async (payload) => {
          const row = payload.new as Record<string, unknown>;
          // fetch the sender profile
          const { data: prof } = await supabase
            .from('profiles')
            .select('id, name, initials, color, online, skills')
            .eq('id', row.user_id)
            .maybeSingle();

          const msg: ChatMessage = {
            id: row.id as string,
            group_id: groupId,
            user_id: row.user_id as string | undefined,
            kind: row.kind as 'msg' | 'system',
            text: row.text as string,
            created_at: row.created_at as string,
            profile: prof ?? undefined,
          };
          setMessages((prev) => [...prev, msg]);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [groupId]);

  async function sendMessage(userId: string, text: string, kind: 'msg' | 'system' = 'msg') {
    if (!groupId) return;
    await supabase.from('chat_messages').insert({ group_id: groupId, user_id: userId, text, kind });
    // realtime will add it to the list
  }

  return { messages, loading, sendMessage };
}
