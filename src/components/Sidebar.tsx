import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Timer, User, Plus, Ghost } from 'lucide-react';
import { useGroups } from '../hooks/useGroups';
import { useAuth } from '../hooks/useAuth';
import { useXP } from '../contexts/XPContext';
import { Avatar } from './Avatar';
import { XPBar } from './XPBar';
import { CreateGroupModal } from '../screens/Groups/CreateGroupModal';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', Icon: Home,  path: '/dashboard' },
  { id: 'pomodoro',  label: 'Pomodoro',  Icon: Timer, path: '/pomodoro' },
  { id: 'aura',      label: 'Aura',      Icon: Ghost, path: '/aura' },
  { id: 'profile',   label: 'Profile',   Icon: User,  path: '/profile' },
];

function activeId(pathname: string) {
  if (pathname === '/dashboard') return 'dashboard';
  if (pathname.startsWith('/groups')) return 'groups';
  if (pathname.startsWith('/pomodoro')) return 'pomodoro';
  if (pathname.startsWith('/aura')) return 'aura';
  if (pathname.startsWith('/profile')) return 'profile';
  return 'dashboard';
}

export function Sidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const active = activeId(pathname);
  const { groups } = useGroups();
  const { profile } = useAuth();
  const { level, levelProgress, xpToNext, xp } = useXP();
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  return (
    <>
      <aside className="glass" style={{
        width: 232, padding: 16, display: 'flex', flexDirection: 'column', gap: 24,
        borderRadius: 16, flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '4px 6px' }}>
          <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.01em' }} className="game-banner">ProcrastiNot</div>
        </div>

        {/* Nav */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV_ITEMS.map(({ id, label, Icon, path }) => {
            const isActive = active === id;
            return (
              <button key={id} className="row-hover" onClick={() => navigate(path)} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px', borderRadius: 10,
                background: isActive ? 'var(--accent-tint)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                fontWeight: isActive ? 600 : 500, fontSize: 14,
                cursor: 'pointer', border: 'none', width: '100%', textAlign: 'left',
              }}>
                <Icon size={18} strokeWidth={isActive ? 1.9 : 1.6} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Groups list */}
        <div style={{ marginTop: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px 8px' }}>
            <div className="ss-micro">Your guilds</div>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="btn btn--ghost"
              style={{ height: 22, width: 22, padding: 0, borderRadius: 6 }}
              title="New group"
            >
              <Plus size={14} strokeWidth={2} color="var(--text-muted)" />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {groups.length === 0 && (
              <div style={{ padding: '8px 12px', fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No guilds yet
              </div>
            )}
            {groups.map((g) => (
              <button key={g.id} className="row-hover" onClick={() => navigate(`/groups/${g.id}`)} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 12px', borderRadius: 10, cursor: 'pointer',
                border: 'none', background: pathname.includes(g.id) ? 'var(--accent-tint)' : 'transparent',
                width: '100%', textAlign: 'left',
              }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: g.color, flexShrink: 0 }} />
                <div style={{ fontSize: 13, color: pathname.includes(g.id) ? 'var(--accent)' : 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {g.name}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ flex: 1 }} />

        {/* Compact XP strip */}
        <button
          onClick={() => navigate('/profile')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', width: '100%', padding: '8px 4px', borderRadius: 8 }}
          className="row-hover"
          title={`Level ${level} · ${xp} XP`}
        >
          <XPBar level={level} xp={xp} xpToNext={xpToNext} levelProgress={levelProgress} compact />
        </button>

        {/* User chip */}
        <button
          onClick={() => navigate('/profile')}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: 10, borderRadius: 12, border: '1px solid var(--border)',
            background: 'transparent', cursor: 'pointer', width: '100%', textAlign: 'left',
          }}
          className="row-hover"
        >
          {profile
            ? <Avatar profile={profile} size="md" presence />
            : <div className="avatar avatar--md" style={{ background: 'var(--accent-tint)' }} />
          }
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {profile?.name ?? 'Loading…'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {profile?.email ?? ''}
            </div>
          </div>
        </button>
      </aside>

      {showCreateGroup && <CreateGroupModal onClose={() => setShowCreateGroup(false)} />}
    </>
  );
}
