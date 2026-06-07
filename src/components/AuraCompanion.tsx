import type { AuraConfig } from '../types';

const AURA_COLORS: Record<string, string> = {
  air:   '#7EB8F7',
  fire:  '#F5A623',
  water: '#4EC9B0',
  earth: '#8DB35A',
};

type AuraSize = 'sm' | 'md' | 'lg';

const SIZE_MAP: Record<AuraSize, { body: number; eye: number; cap: number }> = {
  sm: { body: 48, eye: 5,  cap: 14 },
  md: { body: 80, eye: 8,  cap: 22 },
  lg: { body: 120, eye: 11, cap: 32 },
};

interface AuraCompanionProps {
  config?: AuraConfig | null;
  size?: AuraSize;
  dialogue?: string;
}

export function AuraCompanion({ config, size = 'md', dialogue }: AuraCompanionProps) {
  const type = config?.aura_type ?? 'air';
  const color = config?.color ?? AURA_COLORS[type];
  const intensity = config?.particle_intensity ?? 50;
  const particleCount = Math.round(intensity / 20); // 0–5 particles
  const dims = SIZE_MAP[size];

  const bodyWidth = dims.body;
  const bodyHeight = Math.round(dims.body * 1.2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size === 'lg' ? 16 : 10 }}>
      {/* Companion */}
      <div style={{ position: 'relative', width: bodyWidth + 20, height: bodyHeight + 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Particles */}
        {Array.from({ length: particleCount }).map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 5, height: 5, borderRadius: '50%',
            background: color,
            opacity: 0.7,
            top: `${20 + (i * 15) % 60}%`,
            left: `${10 + (i * 22) % 80}%`,
            animation: `sparkle-spin ${2 + i * 0.4}s linear ${i * 0.3}s infinite`,
          }} />
        ))}

        {/* Ghost body */}
        <div style={{
          position: 'relative',
          width: bodyWidth,
          height: bodyHeight,
          animation: 'aura-float 2.5s ease-in-out infinite',
        }}>
          {/* Glow */}
          <div style={{
            position: 'absolute',
            inset: -8,
            borderRadius: '50% 50% 40% 40% / 60% 60% 40% 40%',
            background: `radial-gradient(ellipse, ${color}30 0%, transparent 70%)`,
            animation: 'aura-glow-pulse 2.5s ease-in-out infinite',
          }} />

          {/* Main body */}
          <div style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50% 50% 45% 45% / 60% 60% 40% 40%',
            background: `linear-gradient(160deg, #fff 0%, ${color}22 100%)`,
            boxShadow: `0 0 ${dims.body / 3}px ${color}55, inset 0 -8px 16px rgba(0,0,0,0.08)`,
          }} />

          {/* Eyes */}
          <div style={{
            position: 'absolute',
            top: '35%',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: dims.eye * 1.8,
          }}>
            <div style={{ width: dims.eye, height: dims.eye, borderRadius: '50%', background: '#1a1030' }} />
            <div style={{ width: dims.eye, height: dims.eye, borderRadius: '50%', background: '#1a1030' }} />
          </div>

          {/* Graduation cap */}
          <div style={{ position: 'absolute', top: -dims.cap * 0.6, left: '50%', transform: 'translateX(-50%)', pointerEvents: 'none' }}>
            {/* Brim */}
            <div style={{
              width: dims.cap * 1.5, height: dims.cap * 0.18,
              background: '#1a1030',
              borderRadius: 2,
              marginBottom: 0,
            }} />
            {/* Cap body */}
            <div style={{
              width: dims.cap * 0.9,
              height: dims.cap * 0.55,
              background: '#1a1030',
              margin: `0 auto`,
              clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)',
            }} />
            {/* Tassel */}
            <div style={{
              position: 'absolute',
              top: 0, right: dims.cap * 0.1,
              width: 2, height: dims.cap * 0.7,
              background: color,
              borderRadius: 1,
            }} />
          </div>

          {/* Wispy bottom */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{
              position: 'absolute',
              bottom: -dims.body * 0.08,
              left: `${20 + i * 25}%`,
              width: dims.body * 0.22,
              height: dims.body * 0.18,
              borderRadius: '50% 50% 60% 60%',
              background: `linear-gradient(180deg, #fff, transparent)`,
              opacity: 0.8,
            }} />
          ))}
        </div>
      </div>

      {/* Dialogue bubble */}
      {dialogue && (
        <div style={{
          background: 'rgba(255,235,180,0.1)',
          border: '1px solid rgba(212,175,55,0.3)',
          borderRadius: 12,
          padding: '8px 14px',
          fontSize: size === 'lg' ? 14 : 12,
          color: 'var(--text-secondary)',
          textAlign: 'center',
          maxWidth: size === 'lg' ? 280 : 200,
          lineHeight: 1.5,
        }}>
          {dialogue}
        </div>
      )}
    </div>
  );
}
