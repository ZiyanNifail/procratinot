interface XPBarProps {
  level: number;
  xp: number;
  xpToNext: number;
  levelProgress: number;
  compact?: boolean;
}

export function XPBar({ level, xp, xpToNext, levelProgress, compact = false }: XPBarProps) {
  const pct = Math.min(Math.max(levelProgress * 100, 0), 100);

  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span className="lvl-badge">Lvl {level}</span>
        <div className="xp-bar-track" style={{ flex: 1 }}>
          <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span className="lvl-badge">Lvl {level}</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
          {xp.toLocaleString()} / {(xp + xpToNext).toLocaleString()} XP
        </span>
      </div>
      <div className="xp-bar-track">
        <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right' }}>
        {xpToNext} XP to level {level + 1}
      </div>
    </div>
  );
}
