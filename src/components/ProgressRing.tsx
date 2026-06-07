interface ProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
  label?: boolean;
  accent?: string;
}

export function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  label = true,
  accent = 'var(--accent)',
}: ProgressRingProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(1, Math.max(0, value)));
  const strokeColor = value >= 1 ? 'var(--status-completed)' : accent;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={strokeColor} strokeWidth={stroke}
          strokeDasharray={c} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 400ms ease-out' }}
        />
      </svg>
      {label && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: size > 80 ? 18 : 13, fontWeight: 600,
          fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em',
        }}>
          {Math.round(value * 100)}%
        </div>
      )}
    </div>
  );
}
