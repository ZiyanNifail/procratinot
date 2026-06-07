import { useState } from 'react';
import type { EarnedBadge } from '../types';

interface BadgeSlotProps {
  badge?: EarnedBadge;
}

export function BadgeSlot({ badge }: BadgeSlotProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`badge-slot ${badge ? 'badge-slot--earned' : 'badge-slot--empty'}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ position: 'relative' }}
    >
      {badge ? (
        <>
          <div style={{ fontSize: 32, lineHeight: 1 }}>{badge.icon}</div>
          {/* Tooltip */}
          {hovered && (
            <div style={{
              position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(20,15,40,0.95)', border: '1px solid rgba(212,175,55,0.3)',
              borderRadius: 8, padding: '6px 10px', whiteSpace: 'nowrap', zIndex: 10,
              pointerEvents: 'none',
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--game-gold)' }}>{badge.name}</div>
              {badge.description && (
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{badge.description}</div>
              )}
            </div>
          )}
        </>
      ) : (
        <span style={{ fontSize: 22, opacity: 0.2, color: 'var(--game-gold)' }}>?</span>
      )}
    </div>
  );
}
