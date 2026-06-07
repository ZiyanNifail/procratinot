import { Flame } from 'lucide-react';

const BAR_DATA = [40, 65, 28, 75, 50, 90, 45];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function FocusStats({ compact = false }: { compact?: boolean }) {
  return (
    <div className="glass" style={{ padding: 20, width: '100%' }}>
      {compact ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div className="ss-micro">This week</div>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--urgency-mid)', fontWeight: 600 }}>
            <Flame size={14} strokeWidth={1.6} /> 12 days
          </span>
        </div>
      ) : (
        <div className="ss-micro" style={{ marginBottom: 12 }}>This week</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr 1fr' : '1fr 1fr', gap: compact ? 16 : 16 }}>
        <div>
          <div style={{ fontSize: compact ? 20 : 24, fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>14</div>
          <div className="ss-caption" style={{ fontSize: compact ? 11 : 13 }}>Sessions</div>
        </div>
        <div>
          <div style={{ fontSize: compact ? 20 : 24, fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>5h 50m</div>
          <div className="ss-caption" style={{ fontSize: compact ? 11 : 13 }}>Focus time</div>
        </div>
        {!compact && (
          <>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', display: 'flex', alignItems: 'baseline', gap: 4 }}>
                12 <Flame size={18} color="var(--urgency-mid)" strokeWidth={1.6} />
              </div>
              <div className="ss-caption">Day streak</div>
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>7</div>
              <div className="ss-caption">Tasks touched</div>
            </div>
          </>
        )}
      </div>

      {!compact && (
        <div style={{ marginTop: 16 }}>
          <div className="ss-caption" style={{ fontSize: 11, marginBottom: 6 }}>Daily focus minutes · last 7 days</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 72 }}>
            {BAR_DATA.map((v, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                <div style={{
                  width: '100%', height: `${(v / 100) * 100}%`,
                  background: i === 5 ? 'var(--accent)' : 'var(--accent-tint)',
                  borderRadius: 4, minHeight: 4,
                }} />
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{DAYS[i]}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
