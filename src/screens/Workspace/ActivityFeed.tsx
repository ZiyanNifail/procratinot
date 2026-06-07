import { useParams } from 'react-router-dom';
import { useActivityFeed } from '../../hooks/useActivityFeed';
import { Avatar } from '../../components/Avatar';
import { xpForLevel } from '../../types';

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function ActivityFeed() {
  const { groupId } = useParams();
  const { roster, events, loading } = useActivityFeed(groupId);

  if (loading) {
    return <div style={{ padding: 16, color: 'var(--text-muted)', fontSize: 13 }}>Loading activity…</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Clan Roster ───────────────────────────────── */}
      <div>
        <div className="ss-micro" style={{ marginBottom: 12 }}>Clan roster</div>
        {roster.length === 0 ? (
          <div className="ss-caption" style={{ fontStyle: 'italic' }}>No members yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {roster.map(({ profile, level, xp, recentEvent }) => {
              const thisLevelXp = xpForLevel(level);
              const nextLevelXp = xpForLevel(level + 1);
              const prog = nextLevelXp > thisLevelXp
                ? Math.max(0, Math.min(1, (xp - thisLevelXp) / (nextLevelXp - thisLevelXp)))
                : 1;

              return (
                <div key={profile.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', borderRadius: 12,
                  background: 'rgba(255,235,180,0.04)',
                  border: '1px solid rgba(212,175,55,0.15)',
                }}>
                  <Avatar profile={profile} size="md" presence />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>@{profile.name.split(' ')[0]}</span>
                      <span className="lvl-badge" style={{ fontSize: 10 }}>Lvl {level}</span>
                    </div>
                    {recentEvent && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        "{recentEvent.reason}" <span style={{ color: 'var(--game-gold)' }}>(+{recentEvent.amount} XP)</span>
                      </div>
                    )}
                  </div>
                  {/* Mini XP bar */}
                  <div style={{ width: 56 }}>
                    <div className="xp-bar-track" style={{ height: 5 }}>
                      <div className="xp-bar-fill" style={{ width: `${Math.min(prog * 100, 100)}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Activity feed ─────────────────────────────── */}
      {events.length > 0 && (
        <div>
          <div className="ss-micro" style={{ marginBottom: 12 }}>Recent activity</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {events.slice(0, 15).map((e) => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {e.profile && <Avatar profile={e.profile} size="sm" />}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>@{e.profile?.name?.split(' ')[0] ?? 'Someone'}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}> — {e.reason}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <span style={{ fontSize: 11, color: 'var(--game-gold)', fontWeight: 700 }}>+{e.amount}</span>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>XP</span>
                </div>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', flexShrink: 0, minWidth: 48, textAlign: 'right' }}>
                  {timeAgo(e.created_at)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
