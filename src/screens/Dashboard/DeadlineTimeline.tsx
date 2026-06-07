import { Calendar } from 'lucide-react';
import type { Urgency } from '../../types';

const items: { day: string; date: string; label: string; group: string; urgency: Urgency; when: string }[] = [
  { day: 'Tue', date: '22', label: 'Quiz Prep',         group: 'CS 401',   urgency: 'high', when: 'in 2d' },
  { day: 'Thu', date: '24', label: 'Project 3',         group: 'CS 401',   urgency: 'high', when: 'in 4d' },
  { day: 'Fri', date: '25', label: 'Essay · Modernist', group: 'ENG 220',  urgency: 'mid',  when: 'in 5d' },
  { day: 'Mon', date: '28', label: 'Lab Report 4',      group: 'STAT 305', urgency: 'low',  when: 'in 8d' },
  { day: 'Wed', date: '30', label: 'Studio Critique',   group: 'DSGN 480', urgency: 'low',  when: 'in 10d' },
  { day: 'Fri', date: '01', label: 'Pop Quiz',          group: 'CS 401',   urgency: 'mid',  when: 'in 12d' },
];

export function DeadlineTimeline() {
  return (
    <div className="glass" style={{ padding: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <div className="ss-micro">Upcoming deadlines</div>
          <div className="ss-h2" style={{ marginTop: 2 }}>Next 2 weeks</div>
        </div>
        <button className="btn btn--sm btn--ghost" style={{ gap: 6 }}>
          <Calendar size={14} strokeWidth={1.6} /> Calendar
        </button>
      </div>
      <div className="ss-scroll" style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
        {items.map((it, i) => (
          <div key={i} style={{
            minWidth: 140, padding: 14,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderLeft: `3px solid var(--urgency-${it.urgency})`,
            borderRadius: 12,
            display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{it.date}</span>
              <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>{it.day}</span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.label}</div>
            <div className="ss-caption" style={{ fontSize: 11 }}>{it.group} · {it.when}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
