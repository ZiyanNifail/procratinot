import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Users, Timer, User, Ghost } from 'lucide-react';

const TABS = [
  { id: 'dashboard', label: 'Home',    Icon: Home,  path: '/dashboard' },
  { id: 'groups',    label: 'Guilds',  Icon: Users, path: '/groups' },
  { id: 'pomodoro',  label: 'Focus',   Icon: Timer, path: '/pomodoro' },
  { id: 'aura',      label: 'Aura',    Icon: Ghost, path: '/aura' },
  { id: 'profile',   label: 'Profile', Icon: User,  path: '/profile' },
];

function activeId(pathname: string) {
  if (pathname === '/dashboard') return 'dashboard';
  if (pathname === '/groups') return 'groups';
  if (pathname.startsWith('/groups/')) return 'groups';
  if (pathname.startsWith('/pomodoro')) return 'pomodoro';
  if (pathname.startsWith('/aura')) return 'aura';
  if (pathname.startsWith('/profile')) return 'profile';
  return 'dashboard';
}

export function BottomTabs() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const active = activeId(pathname);

  return (
    <div className="glass" style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      borderRadius: '20px 20px 0 0',
      padding: '10px 8px 22px',
      display: 'flex', justifyContent: 'space-around',
      borderBottom: 'none', zIndex: 100,
    }}>
      {TABS.map(({ id, label, Icon, path }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => navigate(path)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
              color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              fontSize: 10, fontWeight: 500, minWidth: 48,
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            }}
          >
            <Icon size={20} strokeWidth={isActive ? 1.9 : 1.6} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
