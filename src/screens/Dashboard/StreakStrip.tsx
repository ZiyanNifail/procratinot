import { Flame } from 'lucide-react';

const days = ['M','T','W','T','F','S','S'];
const filled = [true, true, true, false, true, true, false];
const today = 5;

export function StreakStrip({ compact = false }: { compact?: boolean }) {
  return (
    <div className="glass" style={{ padding: compact ? 14 : 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div className="ss-micro">Streak</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
            <Flame size={22} color="var(--urgency-mid)" strokeWidth={1.6} />
            <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>12</span>
            <span className="ss-caption">days</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {days.map((d, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: 14, height: 14, borderRadius: 4,
                background: filled[i] ? 'var(--urgency-mid)' : 'var(--border)',
                border: i === today ? '2px solid var(--accent)' : 'none',
                opacity: filled[i] ? 1 : 0.6,
              }} />
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
