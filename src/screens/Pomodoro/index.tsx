import { Bell } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useAuth } from '../../hooks/useAuth';
import { usePomodoro } from '../../hooks/usePomodoro';
import { Sidebar } from '../../components/Sidebar';
import { BottomTabs } from '../../components/BottomTabs';
import { TopBar } from '../../components/TopBar';
import { PomoRing } from './PomoRing';
import { FocusStats } from './FocusStats';

function ModeToggle({ active, onChange }: { active: string; onChange: (m: 'focus' | 'short' | 'long') => void }) {
  const modes = [
    { id: 'focus' as const, label: 'Focus',       mins: 25 },
    { id: 'short' as const, label: 'Short break', mins: 5  },
    { id: 'long'  as const, label: 'Long break',  mins: 15 },
  ];
  return (
    <div style={{ display: 'flex', gap: 6, padding: 6, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 999 }}>
      {modes.map((m) => {
        const isActive = m.id === active;
        return (
          <button key={m.id} onClick={() => onChange(m.id)} style={{
            padding: '8px 16px', borderRadius: 999, fontSize: 13, fontWeight: 600,
            background: isActive ? 'var(--accent)' : 'transparent',
            color: isActive ? '#fff' : 'var(--text-secondary)',
            cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            {m.label}
            <span style={{ opacity: isActive ? 0.7 : 0.5, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>{m.mins}m</span>
          </button>
        );
      })}
    </div>
  );
}

export default function PomodoroScreen() {
  const isMobile = useIsMobile();
  if (isMobile) return <MobilePomodoro />;
  return <DesktopPomodoro />;
}

function DesktopPomodoro() {
  const { profile } = useAuth();
  const { state, minutes, seconds, progress, play, pause, reset, setMode, toggleMute } = usePomodoro();
  const modeName = state.mode === 'focus' ? 'Focus' : state.mode === 'short' ? 'Short break' : 'Long break';

  return (
    <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        <TopBar title="Focus" subtitle="Quiet, deliberate work — one task at a time" />

        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, minHeight: 0, overflow: 'hidden' }}>
          {/* Timer panel */}
          <div className="glass" style={{ padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 32 }}>
            <ModeToggle active={state.mode} onChange={setMode} />
            <PomoRing value={progress} label={`${minutes}:${seconds}`} sub={modeName} size={320} stroke={14} />
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button className="btn btn--icon" style={{ width: 48, height: 48 }} onClick={reset} title="Reset">↺</button>
              <button className="btn btn--primary" style={{ height: 56, padding: '0 28px', fontSize: 15, borderRadius: 14, gap: 10 }} onClick={state.running ? pause : play}>
                {state.running ? '⏸ Pause' : '▶ Play'}
              </button>
              <button className="btn btn--icon" style={{ width: 48, height: 48 }} title="Settings">⚙</button>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span className="ss-caption">Today's sessions</span>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} style={{ width: 10, height: 10, borderRadius: 5, background: i <= (state.session % 4 || 4) ? 'var(--accent)' : 'var(--border)' }} />
              ))}
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }} className="ss-scroll">
            {/* Focusing on */}
            <div className="glass" style={{ padding: 20 }}>
              <div className="ss-micro">Focusing on</div>
              <div style={{ marginTop: 12, fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                {profile ? `${profile.name}'s session` : 'No task selected'}
              </div>
              <div className="ss-caption" style={{ marginTop: 6 }}>Navigate to a task to link it here.</div>
            </div>

            <FocusStats />

            {/* Mute toggle */}
            <div className="glass" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Bell size={18} strokeWidth={1.6} color="var(--text-secondary)" />
              <div style={{ flex: 1, fontSize: 13 }}>Mute notifications during focus</div>
              <button onClick={toggleMute} style={{
                width: 32, height: 18, borderRadius: 9,
                background: state.muted ? 'var(--accent)' : 'var(--border)',
                position: 'relative', flexShrink: 0, border: 'none', cursor: 'pointer', transition: 'background 200ms',
              }}>
                <div style={{ position: 'absolute', top: 2, width: 14, height: 14, borderRadius: 7, background: '#fff', transition: 'left 200ms', left: state.muted ? 16 : 2 }} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function MobilePomodoro() {
  const { state, minutes, seconds, progress, play, pause, reset, setMode } = usePomodoro();
  const modeName = state.mode === 'focus' ? 'Focus' : state.mode === 'short' ? 'Short break' : 'Long break';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', paddingBottom: 80 }}>
      <TopBar mobile title="Focus" subtitle="One task at a time" />
      <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: '20px 16px 24px', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
        <ModeToggle active={state.mode} onChange={setMode} />
        <PomoRing value={progress} label={`${minutes}:${seconds}`} sub={modeName} size={260} stroke={12} />
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button className="btn btn--icon" style={{ width: 44, height: 44 }} onClick={reset}>↺</button>
          <button className="btn btn--primary" style={{ height: 52, padding: '0 24px', fontSize: 15, borderRadius: 14, gap: 10 }} onClick={state.running ? pause : play}>
            {state.running ? '⏸ Pause' : '▶ Play'}
          </button>
          <button className="btn btn--icon" style={{ width: 44, height: 44 }}>⚙</button>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{ width: 9, height: 9, borderRadius: 5, background: i <= (state.session % 4 || 4) ? 'var(--accent)' : 'var(--border)' }} />
          ))}
          <span className="ss-caption" style={{ fontSize: 11, marginLeft: 4 }}>{state.session} / 4 today</span>
        </div>
        <FocusStats compact />
      </div>
      <BottomTabs />
    </div>
  );
}
