import { Pause, RotateCcw } from 'lucide-react';
import { usePomodoro } from '../../hooks/usePomodoro';

export function PomodoroWidget() {
  const { state, minutes, seconds, progress, play, pause, reset } = usePomodoro();
  const size = 72;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 14, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12 }}>
      <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--accent)" strokeWidth={stroke}
            strokeDasharray={c} strokeDashoffset={c * (1 - progress)}
            strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.9s linear' }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{minutes}:{seconds}</div>
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="ss-micro" style={{ color: 'var(--accent)' }}>
          {state.mode === 'focus' ? 'Focus' : state.mode === 'short' ? 'Short break' : 'Long break'} · session {state.session}/4
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>Working on this task</div>
        <div className="ss-caption" style={{ fontSize: 11, marginTop: 2 }}>
          {state.mode === 'focus' ? `Break in ${minutes}m ${seconds}s` : `Focus resumes in ${minutes}m ${seconds}s`}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn--icon btn--ghost" onClick={state.running ? pause : play}>
          {state.running ? <Pause size={16} strokeWidth={1.6} /> : <span style={{ fontSize: 14 }}>▶</span>}
        </button>
        <button className="btn btn--icon btn--ghost" onClick={reset}>
          <RotateCcw size={16} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
