import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { UserPlus, MoreHorizontal } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useGroups } from '../../hooks/useGroups';
import { useGroupMembers } from '../../hooks/useGroupMembers';
import { Sidebar } from '../../components/Sidebar';
import { BottomTabs } from '../../components/BottomTabs';
import { AvatarStack } from '../../components/AvatarStack';
import { MembersProvider } from '../../contexts/MembersContext';
import { InviteModal } from '../Groups/InviteModal';
import { AssignmentsRail } from './AssignmentsRail';
import { Chat } from './Chat';
import { TaskBoard } from './TaskBoard';
import { ActivityFeed } from './ActivityFeed';
import { QuestsKanban } from './QuestsKanban';

type RightTab = 'tasks' | 'quests' | 'activity';
type MobileTab = 'chat' | 'assignments' | 'tasks' | 'quests' | 'activity';

function GroupHeader({ mobile = false, onInviteClick }: { mobile?: boolean; onInviteClick: () => void }) {
  const { groupId } = useParams();
  const { groups } = useGroups();
  const group = groups.find((g) => g.id === groupId);
  const initials = group?.course?.split(' ')[0]?.slice(0, 2)?.toUpperCase() ?? 'GR';

  return (
    <div className="glass" style={{
      padding: mobile ? '12px 16px' : '14px 20px',
      borderRadius: mobile ? 0 : 16,
      display: 'flex', alignItems: 'center', gap: 16,
      ...(mobile ? { borderLeft: 'none', borderRight: 'none', borderTop: 'none' } : {}),
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 8, background: group?.color ?? 'var(--accent)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0,
        boxShadow: group?.color ? `0 0 10px ${group.color}55` : 'none',
      }}>{initials}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="ss-h2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {group?.name ?? 'Loading…'}
        </div>
        <div className="ss-caption" style={{ fontSize: 12 }}>
          {group ? `${group.memberCount} member${group.memberCount !== 1 ? 's' : ''} · ${group.course}` : ''}
        </div>
      </div>
      {group && <AvatarStack ids={group.memberIds} size="md" max={4} />}
      <button className="btn btn--game btn--sm" style={{ gap: 6, flexShrink: 0 }} onClick={onInviteClick}>
        <UserPlus size={15} strokeWidth={1.8} />
        {!mobile && 'Invite'}
      </button>
      {mobile && <button className="btn btn--icon btn--ghost"><MoreHorizontal size={18} strokeWidth={1.6} /></button>}
    </div>
  );
}

export default function WorkspaceScreen() {
  const { groupId } = useParams();
  const { members, membersMap, inviteMember, refetch } = useGroupMembers(groupId);
  const { groups } = useGroups();
  const group = groups.find((g) => g.id === groupId);
  const isMobile = useIsMobile();
  const [showInvite, setShowInvite] = useState(false);

  async function handleInvite(email: string) {
    const profile = await inviteMember(email, group?.name ?? 'your guild');
    refetch();
    return profile;
  }

  return (
    <MembersProvider members={members} membersMap={membersMap}>
      {isMobile
        ? <MobileWorkspace onInviteClick={() => setShowInvite(true)} />
        : <DesktopWorkspace onInviteClick={() => setShowInvite(true)} />
      }
      {showInvite && (
        <InviteModal
          groupName={group?.name ?? 'this guild'}
          onInvite={handleInvite}
          onClose={() => setShowInvite(false)}
        />
      )}
    </MembersProvider>
  );
}

function DesktopWorkspace({ onInviteClick }: { onInviteClick: () => void }) {
  const [rightTab, setRightTab] = useState<RightTab>('tasks');

  return (
    <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        <GroupHeader onInviteClick={onInviteClick} />

        {/* Main 3-pane layout */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '280px 1fr 340px', gap: 16, minHeight: 0, overflow: 'hidden' }}>
          {/* Left — assignments */}
          <aside className="glass ss-scroll" style={{ padding: 16, overflowY: 'auto' }}>
            <AssignmentsRail />
          </aside>

          {/* Centre — chat */}
          <Chat />

          {/* Right — tabbed: Tasks / Quests / Activity */}
          <aside className="glass" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Tab bar */}
            <div style={{ display: 'flex', gap: 2, padding: '10px 12px 0', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
              {([
                { id: 'tasks',    label: 'Tasks' },
                { id: 'quests',   label: 'Quests' },
                { id: 'activity', label: 'Activity' },
              ] as { id: RightTab; label: string }[]).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setRightTab(t.id)}
                  style={{
                    padding: '6px 12px 10px', border: 'none', cursor: 'pointer', background: 'none',
                    fontSize: 12, fontWeight: rightTab === t.id ? 700 : 500,
                    color: rightTab === t.id ? 'var(--accent)' : 'var(--text-muted)',
                    borderBottom: rightTab === t.id ? '2px solid var(--accent)' : '2px solid transparent',
                    marginBottom: -1,
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {/* Panel content */}
            <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: 18 }}>
              {rightTab === 'tasks'    && <TaskBoard />}
              {rightTab === 'quests'   && <QuestsKanban />}
              {rightTab === 'activity' && <ActivityFeed />}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function MobileWorkspace({ onInviteClick }: { onInviteClick: () => void }) {
  const [tab, setTab] = useState<MobileTab>('chat');
  const TABS: { id: MobileTab; label: string }[] = [
    { id: 'chat',        label: 'Chat' },
    { id: 'assignments', label: 'Tasks' },
    { id: 'quests',      label: 'Quests' },
    { id: 'activity',    label: 'Activity' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', paddingBottom: 80 }}>
      <GroupHeader mobile onInviteClick={onInviteClick} />
      <div style={{ display: 'flex', padding: '8px 12px', gap: 2, borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, overflowX: 'auto' }}>
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flexShrink: 0, textAlign: 'center', padding: '8px 12px', borderRadius: 8,
            fontSize: 12, fontWeight: tab === t.id ? 600 : 500,
            color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)',
            background: tab === t.id ? 'var(--accent-tint)' : 'transparent',
            border: 'none', cursor: 'pointer',
          }}>{t.label}</button>
        ))}
      </div>
      {tab === 'chat' && (
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Chat mobile />
        </div>
      )}
      {tab === 'assignments' && (
        <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: 14 }}><TaskBoard /></div>
      )}
      {tab === 'quests' && (
        <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: 14 }}><QuestsKanban /></div>
      )}
      {tab === 'activity' && (
        <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: 14 }}><ActivityFeed /></div>
      )}
      <BottomTabs />
    </div>
  );
}
