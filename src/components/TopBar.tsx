import { Search, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../hooks/useAuth';
import { Avatar } from './Avatar';

interface TopBarProps {
  title: string;
  subtitle?: string;
  mobile?: boolean;
  compact?: boolean;
}

export function TopBar({ title, subtitle, mobile = false, compact = false }: TopBarProps) {
  const { theme, toggle } = useTheme();
  const { profile } = useAuth();

  return (
    <header className="glass" style={{
      padding: mobile ? '12px 16px' : '14px 20px',
      borderRadius: mobile ? 0 : 16,
      display: 'flex', alignItems: 'center', gap: 16,
      ...(mobile ? { borderLeft: 'none', borderRight: 'none', borderTop: 'none' } : {}),
    }}>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="ss-h2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</div>
        {subtitle && <div className="ss-caption" style={{ marginTop: 2 }}>{subtitle}</div>}
      </div>

      {!mobile && !compact && (
        <div className="search" style={{ minWidth: 280 }}>
          <Search size={16} strokeWidth={1.6} color="var(--text-muted)" />
          <input placeholder="Search assignments, tasks, members…" />
          <kbd style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-base)', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border)' }}>⌘K</kbd>
        </div>
      )}

      <button className="btn btn--icon btn--ghost" title="Toggle theme" onClick={toggle}>
        {theme === 'game' ? <Sun size={18} strokeWidth={1.6} /> : <Moon size={18} strokeWidth={1.6} />}
      </button>

      <button className="btn btn--icon btn--ghost" title="Notifications" style={{ position: 'relative' }}>
        <Bell size={18} strokeWidth={1.6} />
        <span style={{ position: 'absolute', top: 8, right: 8, width: 7, height: 7, borderRadius: '50%', background: 'var(--urgency-high)', border: '1.5px solid var(--bg-surface)' }} />
      </button>

      {!mobile && profile && <Avatar profile={profile} size="md" presence />}
    </header>
  );
}
