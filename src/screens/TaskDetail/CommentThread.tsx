import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useComments } from '../../hooks/useComments';
import type { TaskComment } from '../../hooks/useComments';
import { Avatar } from '../../components/Avatar';

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function CommentRow({ c }: { c: TaskComment }) {
  const profile = c.profile;
  const fallback = { initials: '??', color: '#6B7079', name: 'Unknown', online: false };
  const display = profile ?? fallback;

  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <Avatar profile={display} size="sm" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{display.name}</div>
          <div className="ss-caption" style={{ fontSize: 11 }}>{formatTime(c.created_at)}</div>
        </div>
        <div style={{ fontSize: 13, marginTop: 3, lineHeight: 1.5, color: 'var(--text-secondary)', wordBreak: 'break-word' }}>
          {c.text}
        </div>
      </div>
    </div>
  );
}

interface CommentThreadProps {
  taskId: string;
}

export function CommentThread({ taskId }: CommentThreadProps) {
  const { user, profile } = useAuth();
  const { comments, loading, addComment } = useComments(taskId);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new comments arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments.length]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim() || !user || sending) return;
    setSending(true);
    await addComment(user.id, reply.trim());
    setReply('');
    setSending(false);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="ss-micro">
        Comments · {loading ? '…' : comments.length}
      </div>

      {!loading && comments.length === 0 && (
        <div className="ss-caption" style={{ fontStyle: 'italic' }}>
          No comments yet. Be the first!
        </div>
      )}

      {comments.map((c) => <CommentRow key={c.id} c={c} />)}

      <div ref={bottomRef} />

      {/* Input */}
      <form onSubmit={submit} style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        {profile && <Avatar profile={profile} size="sm" />}
        <div className="glass-input" style={{
          flex: 1, padding: '8px 12px',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <input
            placeholder="Add a comment…"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            disabled={sending}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(e as unknown as React.FormEvent); } }}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              font: 'inherit', fontSize: 13, color: 'var(--text-primary)',
            }}
          />
          <button
            type="submit"
            disabled={!reply.trim() || sending}
            style={{
              background: 'none', border: 'none', cursor: reply.trim() ? 'pointer' : 'default',
              color: reply.trim() ? 'var(--accent)' : 'var(--text-muted)',
              padding: 0, display: 'flex', transition: 'color 150ms',
            }}
          >
            <Send size={14} strokeWidth={1.6} />
          </button>
        </div>
      </form>
    </div>
  );
}
