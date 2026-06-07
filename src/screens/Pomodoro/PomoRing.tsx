interface PomoRingProps {
  value: number;
  label: string;
  sub: string;
  size?: number;
  stroke?: number;
}

export function PomoRing({ value, label, sub, size = 320, stroke = 14 }: PomoRingProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id="pomoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-hover)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} opacity="0.5" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="url(#pomoGrad)" strokeWidth={stroke}
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.9s linear' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div className="ss-micro" style={{ color: 'var(--accent)', marginBottom: 8 }}>{sub}</div>
        <div style={{ fontSize: size * 0.22, fontWeight: 700, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{label}</div>
        <div className="ss-caption" style={{ marginTop: 8, fontSize: 12 }}>Session 2 of 4</div>
      </div>
    </div>
  );
}
