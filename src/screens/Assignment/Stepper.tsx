import { Check } from 'lucide-react';

const STEPS = ['Upload', 'AI Review', 'Delegate', 'Confirm'];

export function Stepper({ step }: { step: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
      {STEPS.map((s, i) => (
        <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : undefined }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 24, height: 24, borderRadius: 12, flexShrink: 0,
              background: i < step ? 'var(--status-completed)' : i === step ? 'var(--accent)' : 'var(--border)',
              color: i <= step ? '#fff' : 'var(--text-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 600,
            }}>
              {i < step ? <Check size={13} strokeWidth={2.6} /> : i + 1}
            </div>
            <div style={{
              fontSize: 13, fontWeight: i === step ? 600 : 500,
              color: i === step ? 'var(--text-primary)' : 'var(--text-secondary)',
              whiteSpace: 'nowrap',
            }}>{s}</div>
          </div>
          {i < STEPS.length - 1 && (
            <div style={{
              flex: 1, height: 2, minWidth: 24, margin: '0 12px',
              background: i < step ? 'var(--status-completed)' : 'var(--border)',
            }} />
          )}
        </div>
      ))}
    </div>
  );
}
