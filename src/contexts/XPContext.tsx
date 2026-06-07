import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../hooks/useAuth';
import { usePlayerStats } from '../hooks/usePlayerStats';

interface XPToastData { id: number; amount: number; reason: string }

interface XPContextValue {
  xp: number;
  level: number;
  levelProgress: number;
  xpToNext: number;
  awardXP: (amount: number, reason: string) => Promise<void>;
}

const XPContext = createContext<XPContextValue>({
  xp: 0, level: 1, levelProgress: 0, xpToNext: 50,
  awardXP: async () => {},
});

// ── PROTOTYPE MOCK — set to false for production ──────────────────────────────
const MOCK_XP = true;
// Level 4 at 50% bar: level 4 spans 450–800 XP; midpoint = 625 XP
const MOCK = { xp: 625, level: 4, levelProgress: 0.5, xpToNext: 175 };
// ─────────────────────────────────────────────────────────────────────────────

export function XPProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const rawStats = usePlayerStats(user?.id);
  const { awardXP: rawAward } = rawStats;
  const xp           = MOCK_XP ? MOCK.xp           : rawStats.xp;
  const level        = MOCK_XP ? MOCK.level        : rawStats.level;
  const levelProgress= MOCK_XP ? MOCK.levelProgress: rawStats.levelProgress;
  const xpToNext     = MOCK_XP ? MOCK.xpToNext     : rawStats.xpToNext;
  const [toasts, setToasts] = useState<XPToastData[]>([]);
  const [levelUpInfo, setLevelUpInfo] = useState<{ newLevel: number } | null>(null);
  const [nextId, setNextId] = useState(0);

  const awardXP = useCallback(async (amount: number, reason: string) => {
    const { didLevelUp, newLevel } = await rawAward(amount, reason);
    const id = nextId;
    setNextId((n) => n + 1);
    setToasts((prev) => [...prev, { id, amount, reason }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2200);
    if (didLevelUp) {
      setLevelUpInfo({ newLevel });
    }
  }, [rawAward, nextId]);

  return (
    <XPContext.Provider value={{ xp, level, levelProgress, xpToNext, awardXP }}>
      {children}

      {/* XP toasts rendered via portal */}
      {createPortal(
        <div style={{ position: 'fixed', bottom: 100, right: 24, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 9999, pointerEvents: 'none' }}>
          {toasts.map((t) => (
            <div key={t.id} className="xp-toast">
              +{t.amount} XP — {t.reason}
            </div>
          ))}
        </div>,
        document.body
      )}

      {/* Level up modal */}
      {levelUpInfo && createPortal(
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000,
        }} onClick={() => setLevelUpInfo(null)}>
          <div className="glass lvlup-card" style={{ padding: '48px 56px', textAlign: 'center', maxWidth: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ fontSize: 48 }}>⭐</div>
            <div className="game-banner" style={{ fontSize: 32 }}>LEVEL UP!</div>
            <div style={{ fontSize: 80, fontWeight: 800, color: 'var(--game-gold)', lineHeight: 1, textShadow: '0 0 32px rgba(212,175,55,0.6)' }}>
              {levelUpInfo.newLevel}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              You reached level {levelUpInfo.newLevel}. Keep going!
            </div>
            <button className="btn btn--game" style={{ marginTop: 8, width: '100%' }} onClick={() => setLevelUpInfo(null)}>
              Continue
            </button>
          </div>
        </div>,
        document.body
      )}
    </XPContext.Provider>
  );
}

export const useXP = () => useContext(XPContext);
