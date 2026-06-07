import { supabase } from '../lib/supabase';
import type { ChatMessage } from '../types';

export async function sendMessage(
  groupId: string,
  userId: string,
  text: string,
  kind: 'msg' | 'system' = 'msg'
): Promise<void> {
  const { error } = await supabase
    .from('chat_messages')
    .insert({ group_id: groupId, user_id: userId, text, kind });
  if (error) throw error;
}

export function subscribeToMessages(
  groupId: string,
  onMessage: (msg: ChatMessage) => void
) {
  const channel = supabase
    .channel(`chat:${groupId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `group_id=eq.${groupId}` },
      (payload) => {
        const row = payload.new as Record<string, unknown>;
        onMessage({
          id: row.id as string,
          group_id: groupId,
          user_id: row.user_id as string | undefined,
          kind: row.kind as 'msg' | 'system',
          text: row.text as string,
          created_at: row.created_at as string,
        });
      }
    )
    .subscribe();

  return { unsubscribe: () => supabase.removeChannel(channel) };
}
