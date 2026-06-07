import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, ChevronRight } from 'lucide-react';
import { useGroups } from '../../hooks/useGroups';
import { useIsMobile } from '../../hooks/useIsMobile';
import { Sidebar } from '../../components/Sidebar';
import { BottomTabs } from '../../components/BottomTabs';
import { TopBar } from '../../components/TopBar';
import { CreateGroupModal } from './CreateGroupModal';

export default function GroupsScreen() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { groups, loading } = useGroups();
  const [showCreate, setShowCreate] = useState(false);

  const content = (
    <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '16px 16px 120px' : 24 }}>
      <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Create button */}
        <button
          className="btn btn--game"
          style={{ alignSelf: 'flex-start', gap: 8, height: 44, paddingInline: 20 }}
          onClick={() => setShowCreate(true)}
        >
          <Plus size={16} strokeWidth={2} /> New guild
        </button>

        {/* Groups grid */}
        {loading ? (
          <div className="game-panel" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading guilds…
          </div>
        ) : groups.length === 0 ? (
          <div className="game-panel" style={{ padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--accent-tint)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={26} strokeWidth={1.5} color="var(--accent)" />
            </div>
            <div style={{ textAlign: 'center' }}>
              <div className="game-banner" style={{ fontSize: 18 }}>No guilds yet</div>
              <div className="ss-caption" style={{ marginTop: 6 }}>Create your first guild to start collaborating.</div>
            </div>
            <button className="btn btn--game" style={{ gap: 8 }} onClick={() => setShowCreate(true)}>
              <Plus size={15} strokeWidth={2} /> Create guild
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {groups.map((g) => (
              <button
                key={g.id}
                className="game-panel row-hover"
                onClick={() => navigate(`/groups/${g.id}`)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '16px 20px', cursor: 'pointer',
                  border: '1px solid rgba(212,175,55,0.2)',
                  background: 'rgba(20,15,40,0.7)',
                  width: '100%', textAlign: 'left',
                  transition: 'border-color 150ms ease-out, box-shadow 150ms ease-out',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(212,175,55,0.5)';
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 12px rgba(212,175,55,0.1)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(212,175,55,0.2)';
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
                }}
              >
                {/* Color swatch */}
                <div style={{
                  width: 44, height: 44, borderRadius: 12, background: g.color, flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 0 12px ${g.color}55`,
                }}>
                  <Users size={20} strokeWidth={1.6} color="#fff" />
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {g.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 3 }}>
                    {g.course && (
                      <span className="ss-caption" style={{ fontSize: 12 }}>{g.course}</span>
                    )}
                    <span className="lvl-badge" style={{ fontSize: 10 }}>
                      {g.memberCount} member{g.memberCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <ChevronRight size={18} strokeWidth={1.6} color="var(--text-muted)" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <TopBar mobile title="Guilds" subtitle={`${groups.length} guild${groups.length !== 1 ? 's' : ''}`} />
        {content}
        <BottomTabs />
        {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        <TopBar
          title="Your Guilds"
          subtitle={groups.length > 0 ? `${groups.length} active guild${groups.length !== 1 ? 's' : ''}` : 'Create a guild to get started'}
        />
        {content}
      </main>
      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
