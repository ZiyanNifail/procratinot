import { Sparkles, Check } from 'lucide-react';
import type { AISuggestion } from '../../types';
import { useMember } from '../../contexts/MembersContext';
import { Avatar } from '../../components/Avatar';

interface SuggestionCardProps {
  suggestion: AISuggestion;
  onAccept: () => void;
  onReassign?: () => void;
}

export function SuggestionCard({ suggestion: s, onAccept, onReassign }: SuggestionCardProps) {
  const member = useMember(s.assignee);

  return (
    <div className="card" style={{
      padding: 14, display: 'flex', gap: 14,
      borderColor: s.accepted ? 'color-mix(in oklab, var(--status-completed) 40%, transparent)' : 'var(--border)',
      background: s.accepted ? 'color-mix(in oklab, var(--status-completed) 6%, var(--bg-surface))' : 'var(--bg-surface)',
    }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-tint)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Sparkles size={16} strokeWidth={1.6} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{s.task}</div>
        <div className="ss-caption" style={{ fontSize: 12, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ color: 'var(--accent)', fontWeight: 500 }}>Why this person:</span> {s.reason}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar profile={member} size="sm" />
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{member.name}</div>
              <div className="ss-caption" style={{ fontSize: 11 }}>{member.skills.join(' · ') || 'No skills'}</div>
            </div>
          </div>
          <div style={{ flex: 1 }} />
          <div className="ss-caption" style={{ fontSize: 12 }}>{s.marks} marks</div>
          {s.accepted ? (
            <span className="pill pill--completed" style={{ gap: 4 }}><Check size={12} strokeWidth={2.4} /> Accepted</span>
          ) : (
            <>
              <button className="btn btn--sm" onClick={onReassign}>Reassign</button>
              <button className="btn btn--sm btn--primary" onClick={onAccept}>Accept</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
