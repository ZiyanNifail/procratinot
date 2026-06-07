import { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Paperclip, Smile, Sparkles, Send } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { useAuth } from '../../hooks/useAuth';
import { useMember } from '../../contexts/MembersContext';
import type { ChatMessage } from '../../types';
import { Avatar } from '../../components/Avatar';

function SystemMessage({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '8px 0' }}>
      <div className="div" style={{ flex: 1 }} />
      <span className="pill pill--accent" style={{ fontSize: 11, gap: 6 }}>
        <Sparkles size={12} strokeWidth={1.6} /> {text}
      </span>
      <div className="div" style={{ flex: 1 }} />
    </div>
  );
}


function ChatBubble({ m, currentUserId }: { m: ChatMessage; currentUserId: string }) {
  const member = useMember(m.user_id);
  const profile = m.profile ?? member;
  const isMe = m.user_id === currentUserId;
  const time = m.created_at
    ? new Date(m.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    : '';

  if (m.kind === 'system') return <SystemMessage text={m.text} />;

  return (
    <div style={{ display: 'flex', gap: 10, flexDirection: isMe ? 'row-reverse' : 'row', alignItems: 'flex-end', margin: '6px 0' }}>
      {!isMe && <Avatar profile={profile} size="sm" presence />}
      <div style={{ maxWidth: '70%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
        {!isMe && <div className="ss-caption" style={{ fontSize: 11, marginBottom: 2, marginLeft: 4 }}>{profile.name}</div>}
        <div style={{
          background: isMe ? 'var(--accent)' : 'var(--bg-surface)',
          color: isMe ? '#fff' : 'var(--text-primary)',
          border: isMe ? 'none' : '1px solid var(--border)',
          borderRadius: isMe ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
          padding: '8px 12px', fontSize: 14, lineHeight: 1.45,
        }}>{m.text}</div>
        <div className="ss-caption" style={{ fontSize: 10, marginTop: 2, padding: '0 4px' }}>{time}</div>
      </div>
    </div>
  );
}

function Composer({ onSend }: { onSend: (text: string) => void }) {
  const [value, setValue] = useState('');
  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!value.trim()) return;
    onSend(value.trim());
    setValue('');
  }
  return (
    <form onSubmit={submit} className="glass" style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
      <button type="button" className="btn btn--icon btn--ghost"><Paperclip size={18} strokeWidth={1.6} /></button>
      <button type="button" className="btn btn--icon btn--ghost"><Smile size={18} strokeWidth={1.6} /></button>
      <input
        className="input"
        placeholder="Message your group…"
        style={{ background: 'transparent', border: 'none', boxShadow: 'none', flex: 1 }}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) submit(); }}
      />
      <button type="button" className="btn btn--icon" style={{ color: 'var(--accent)' }}><Sparkles size={16} strokeWidth={1.6} /></button>
      <button type="submit" className="btn btn--icon btn--primary"><Send size={16} strokeWidth={1.6} /></button>
    </form>
  );
}

export function Chat({ mobile = false }: { mobile?: boolean }) {
  const { groupId } = useParams();
  const { user } = useAuth();
  const { messages, sendMessage } = useChat(groupId);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleSend(text: string) {
    if (user && groupId) sendMessage(user.id, text);
  }

  const chatContent = (
    <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: mobile ? '12px 14px' : '12px 18px' }}>
      <div className="ss-caption" style={{ textAlign: 'center', margin: '8px 0', fontSize: 11 }}>Today</div>
      {messages.map((m) => <ChatBubble key={m.id} m={m} currentUserId={user?.id ?? ''} />)}
      <div ref={bottomRef} />
    </div>
  );

  if (mobile) {
    return (
      <>
        {chatContent}
        <div style={{ padding: '8px 12px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
          <Composer onSend={handleSend} />
        </div>
      </>
    );
  }

  return (
    <section className="glass" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <div className="ss-micro">Chat</div>
          <div className="ss-h2" style={{ marginTop: 2 }}>Group chat</div>
        </div>
      </div>
      {chatContent}
      <div style={{ padding: 12, borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        <Composer onSend={handleSend} />
      </div>
    </section>
  );
}
