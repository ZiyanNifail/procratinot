import { Flag, List, Check, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useAuth } from '../../hooks/useAuth';
import { useGroups } from '../../hooks/useGroups';
import { useAssignments } from '../../hooks/useAssignments';
import { useAuraConfig } from '../../hooks/useAuraConfig';
import { useXP } from '../../contexts/XPContext';
import { Sidebar } from '../../components/Sidebar';
import { BottomTabs } from '../../components/BottomTabs';
import { TopBar } from '../../components/TopBar';
import { StatCard } from './StatCard';
import { StreakStrip } from './StreakStrip';
import { UrgencyPill } from '../../components/Pill';
import { ProgressRing } from '../../components/ProgressRing';
import { AuraCompanion } from '../../components/AuraCompanion';
import { XPBar } from '../../components/XPBar';
import type { Assignment } from '../../types';

// Aggregates assignments across all groups
function useAllAssignments(groupIds: string[]) {
  // For simplicity, each group's assignments are fetched via child; here we pass first group
  // In production, use a single cross-group query. For now use first group as demo.
  return useAssignments(groupIds[0]);
}

function EmptyDashboard({ onCreateGroup }: { onCreateGroup: () => void }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 40 }}>
      <div style={{ width: 64, height: 64, borderRadius: 16, background: 'var(--accent-tint)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Users size={28} color="var(--accent)" strokeWidth={1.6} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <div className="ss-h1">Welcome to StudySync</div>
        <div className="ss-body" style={{ color: 'var(--text-secondary)', marginTop: 8, maxWidth: 360 }}>
          Create your first study group to start delegating assignments and working together.
        </div>
      </div>
      <button className="btn btn--primary" style={{ height: 44, gap: 8 }} onClick={onCreateGroup}>
        <Plus size={16} strokeWidth={2} /> Create your first group
      </button>
    </div>
  );
}

import { Users } from 'lucide-react';
import { useState } from 'react';
import { CreateGroupModal } from '../Groups/CreateGroupModal';

export default function DashboardScreen() {
  const isMobile = useIsMobile();
  if (isMobile) return <MobileDashboard />;
  return <DesktopDashboard />;
}

function DesktopDashboard() {
  const { profile } = useAuth();
  const { groups } = useGroups();
  const [showCreate, setShowCreate] = useState(false);
  const firstName = profile?.name?.split(' ')[0] ?? 'there';

  return (
    <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        <TopBar
          title={`Welcome back, ${firstName}`}
          subtitle={groups.length > 0 ? `${groups.length} group${groups.length > 1 ? 's' : ''} · check your assignments below` : 'Ready to get started?'}
        />

        {groups.length === 0 ? (
          <EmptyDashboard onCreateGroup={() => setShowCreate(true)} />
        ) : (
          <DashboardContent groupIds={groups.map((g) => g.id)} />
        )}
      </main>
      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}

function MobileDashboard() {
  const { profile } = useAuth();
  const { groups } = useGroups();
  const [showCreate, setShowCreate] = useState(false);
  const firstName = profile?.name?.split(' ')[0] ?? 'there';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', paddingBottom: 80 }}>
      <TopBar mobile title={`Hi, ${firstName}`} subtitle={`${groups.length} group${groups.length !== 1 ? 's' : ''} this week`} />

      {groups.length === 0 ? (
        <EmptyDashboard onCreateGroup={() => setShowCreate(true)} />
      ) : (
        <MobileDashboardContent groupIds={groups.map((g) => g.id)} />
      )}

      <BottomTabs />
      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}

function CompanionWidget({ assignments }: { assignments: Assignment[] }) {
  const { user } = useAuth();
  const { config } = useAuraConfig(user?.id);
  const { level, levelProgress, xpToNext, xp } = useXP();
  const urgentCount = assignments.filter((a) => a.urgency === 'high').length;

  const dialogue = urgentCount > 0
    ? `${urgentCount} urgent assignment${urgentCount > 1 ? 's' : ''}! Complete tasks for XP! 🔥`
    : assignments.length > 0
    ? `You have ${assignments.length} assignment${assignments.length > 1 ? 's' : ''}. Let's go! ⭐`
    : `Ready to study? Create your first group! ✨`;

  return (
    <div className="game-panel" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
      <AuraCompanion config={config} size="sm" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10, lineHeight: 1.5 }}>
          {dialogue}
        </div>
        <XPBar level={level} xp={xp} xpToNext={xpToNext} levelProgress={levelProgress} compact />
      </div>
    </div>
  );
}

function DashboardContent({ groupIds }: { groupIds: string[] }) {
  const navigate = useNavigate();
  const { assignments, loading } = useAllAssignments(groupIds);
  const { groups } = useGroups();

  const urgent = assignments.filter((a) => a.urgency === 'high');

  return (
    <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <CompanionWidget assignments={assignments} />
      <div style={{ display: 'flex', gap: 16 }}>
        <StatCard label="Your groups" value={groups.length} sub="active study groups" icon={Flag} />
        <StatCard label="Assignments" value={assignments.length} sub={`${urgent.length} high urgency`} icon={List} />
        <StatCard label="Completed" value={assignments.filter((a) => a.progress >= 1).length} sub="this semester" icon={Check} />
        <StreakStrip />
      </div>

      {loading ? (
        <div className="glass" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading assignments…</div>
      ) : assignments.length === 0 ? (
        <div className="glass" style={{ padding: 32, textAlign: 'center' }}>
          <div className="ss-h2">No assignments yet</div>
          <div className="ss-caption" style={{ marginTop: 8 }}>Go to a group and create your first assignment.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, minHeight: 0 }}>
          <div className="glass" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div className="ss-micro">All assignments</div>
              <div className="ss-h2" style={{ marginTop: 2 }}>Sorted by urgency</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[...assignments].sort((a, b) => {
                const u = { high: 0, mid: 1, low: 2 };
                return u[a.urgency] - u[b.urgency];
              }).map((a) => (
                <AssignmentRow key={a.id} a={a} groupName={groups.find((g) => g.id === a.group_id)?.name ?? ''} onClick={() => navigate(`/groups/${a.group_id}/assignments/${a.id}`)} />
              ))}
            </div>
          </div>
          <AssignmentsList assignments={assignments} groups={groups} />
        </div>
      )}
    </div>
  );
}

function MobileDashboardContent({ groupIds }: { groupIds: string[] }) {
  const navigate = useNavigate();
  const { assignments, loading } = useAllAssignments(groupIds);
  const { groups } = useGroups();

  return (
    <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <StatCard label="Groups" value={groups.length} sub="active" icon={Flag} />
        <StatCard label="Assignments" value={assignments.length} sub="total" icon={List} />
      </div>
      <StreakStrip compact />
      {loading ? (
        <div className="glass" style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</div>
      ) : assignments.length > 0 ? (
        <div className="glass" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="ss-micro">Assignments</div>
          {assignments.slice(0, 5).map((a) => (
            <div key={a.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderTop: '1px solid var(--border)' }}
              onClick={() => navigate(`/groups/${a.group_id}/assignments/${a.id}`)} className="row-hover">
              <ProgressRing value={a.progress} size={40} stroke={4} label={false} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
                <div className="ss-caption" style={{ fontSize: 11 }}>{a.dueDisplay ?? 'No due date'} · {a.dueIn}</div>
              </div>
              <UrgencyPill urgency={a.urgency} />
            </div>
          ))}
        </div>
      ) : (
        <div className="glass" style={{ padding: 20, textAlign: 'center' }}>
          <div className="ss-caption">No assignments yet — create one in your group workspace.</div>
        </div>
      )}
    </div>
  );
}

function AssignmentRow({ a, groupName, onClick }: { a: Assignment; groupName: string; onClick: () => void }) {
  return (
    <div className="card row-hover" style={{ cursor: 'pointer', display: 'flex', gap: 16, alignItems: 'center' }} onClick={onClick}>
      <ProgressRing value={a.progress} size={52} stroke={5} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div className="ss-micro">{groupName}</div>
          <UrgencyPill urgency={a.urgency} />
        </div>
        <div style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
        <div className="ss-caption" style={{ marginTop: 2 }}>{a.dueDisplay ?? 'No due date'} · {a.dueIn} · {a.marks} marks</div>
      </div>
    </div>
  );
}

function AssignmentsList({ assignments, groups }: { assignments: Assignment[]; groups: { id: string; name: string }[] }) {
  const navigate = useNavigate();
  return (
    <div className="glass" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ padding: '18px 20px 12px' }}>
        <div className="ss-micro">My assignments</div>
        <div className="ss-h2" style={{ marginTop: 2 }}>All groups</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {assignments.map((a) => {
          const g = groups.find((x) => x.id === a.group_id);
          return (
            <div key={a.id} className="row-hover" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderTop: '1px solid var(--border)', cursor: 'pointer' }}
              onClick={() => navigate(`/groups/${a.group_id}/assignments/${a.id}`)}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-tint)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', flexShrink: 0 }}>
                <List size={16} strokeWidth={1.6} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
                <div className="ss-caption" style={{ fontSize: 12 }}>{g?.name ?? ''} · {a.marks} marks</div>
              </div>
              <UrgencyPill urgency={a.urgency} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
