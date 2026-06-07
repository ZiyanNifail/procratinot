import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, X, Pencil, Camera } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { useGroups } from '../../hooks/useGroups';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useXP } from '../../contexts/XPContext';
// usePlayerBadges replaced with mock data for prototype
import { signOut } from '../../services/auth';
import { Sidebar } from '../../components/Sidebar';
import { BottomTabs } from '../../components/BottomTabs';
import { TopBar } from '../../components/TopBar';
import { Avatar } from '../../components/Avatar';
import { XPBar } from '../../components/XPBar';
import { BadgeSlot } from '../../components/BadgeSlot';
import { makeInitials } from '../../types';

const COLORS = ['#4F6B8F', '#8C6B4F', '#6B8C4F', '#8F4F6B', '#4F8C8C', '#7A6BAF', '#AF6B4F', '#6BAF6B'];

export default function ProfileScreen() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { user, profile: authProfile } = useAuth();
  const { profile, fetch, update, uploadAvatar } = useProfile(user?.id);
  const { groups } = useGroups();
  const { level, levelProgress, xpToNext, xp } = useXP();
  // ── PROTOTYPE MOCK badges ──────────────────────────────────────────────────
  const badges = [
    { id: '1', icon: '⚔️', name: 'First Quest',  description: 'Completed your first task' },
    { id: '2', icon: '🏆', name: 'Delegator',    description: 'Created your first assignment' },
    { id: '3', icon: '📚', name: 'Scholar',      description: 'Completed 10 tasks' },
    // slot 4 intentionally undefined → renders as locked "?" slot
  ];
  // ──────────────────────────────────────────────────────────────────────────

  const [name, setName] = useState('');
  const [color, setColor] = useState('#4F6B8F');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { fetch(); }, [fetch]);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setColor(profile.color);
      setSkills(profile.skills ?? []);
    }
  }, [profile]);

  function addSkill() {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) setSkills((prev) => [...prev, s]);
    setSkillInput('');
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await update({ name, initials: makeInitials(name), color, skills });
    setSaving(false);
    setSaved(true);
    setEditingName(false);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleSignOut() {
    await signOut();
    navigate('/', { replace: true });
  }

  const displayProfile = profile ?? authProfile;
  const guildName = groups[0]?.name ?? 'No guild';

  const content = (
    <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '16px 16px 120px' : 24 }}>
      <form onSubmit={handleSave}>
        <div style={{ maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* RPG Profile Card */}
          <div className="game-panel" style={{ padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>

            {/* Avatar with gold ring + upload overlay */}
            <div style={{ position: 'relative', display: 'inline-block' }}>
              {displayProfile
                ? <Avatar
                    profile={{ ...displayProfile, color, initials: makeInitials(name || displayProfile.name) }}
                    size="xl"
                    style={{ outline: '2px solid var(--game-gold)', outlineOffset: 3, boxShadow: '0 0 16px rgba(212,175,55,0.4)' }}
                  />
                : <div className="avatar avatar--xl" style={{ background: 'var(--accent-tint)', outline: '2px solid var(--game-gold)', outlineOffset: 3 }} />
              }
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={avatarUploading}
                title="Upload profile photo"
                style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 22, height: 22, borderRadius: 6,
                  background: 'var(--accent)', border: '2px solid var(--bg-surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: '#fff', padding: 0,
                }}
              >
                {avatarUploading ? <span style={{ fontSize: 10 }}>…</span> : <Camera size={11} strokeWidth={2.2} />}
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setAvatarUploading(true);
                  try { await uploadAvatar(file); } catch { /* non-fatal */ }
                  finally { setAvatarUploading(false); e.target.value = ''; }
                }}
              />
            </div>

            {/* Name */}
            <div style={{ textAlign: 'center' }}>
              {editingName ? (
                <input
                  autoFocus
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setEditingName(false)}
                  style={{ textAlign: 'center', fontSize: 20, fontWeight: 700, background: 'rgba(255,235,180,0.06)', borderColor: 'rgba(212,175,55,0.4)' }}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}
                >
                  <span style={{ fontSize: 22, fontWeight: 700 }}>{name || displayProfile?.name || 'Your name'}</span>
                  <Pencil size={14} strokeWidth={1.6} color="var(--text-muted)" />
                </button>
              )}
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                Guild: <span style={{ color: 'var(--game-gold)', fontWeight: 600 }}>{guildName}</span>
              </div>
            </div>

            {/* Level + XP bar */}
            <div style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Level</span>
                <span style={{ fontSize: 40, fontWeight: 800, color: 'var(--game-gold)', lineHeight: 1, textShadow: '0 0 20px rgba(212,175,55,0.4)' }}>
                  {level}
                </span>
              </div>
              <XPBar level={level} xp={xp} xpToNext={xpToNext} levelProgress={levelProgress} />
            </div>

            {/* Badges */}
            <div style={{ width: '100%' }}>
              <div className="ss-micro" style={{ marginBottom: 10 }}>Badges</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {/* 3 earned + 1 locked slot for prototype */}
                {[0, 1, 2, 3].map((i) => (
                  <BadgeSlot key={i} badge={badges[i] as never} />
                ))}
              </div>
            </div>
          </div>

          {/* Edit form */}
          <div className="game-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="ss-micro">Profile details</div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Email</label>
              <input className="input" value={user?.email ?? ''} disabled style={{ opacity: 0.6 }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Avatar color</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {COLORS.map((c) => (
                  <button key={c} type="button" onClick={() => setColor(c)} style={{
                    width: 28, height: 28, borderRadius: 8, background: c, border: 'none', cursor: 'pointer',
                    outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2,
                    boxShadow: color === c ? `0 0 8px ${c}80` : 'none',
                  }} />
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Skills</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {skills.map((s) => (
                  <span key={s} className="tag" style={{ gap: 6 }}>
                    {s}
                    <button type="button" onClick={() => setSkills((prev) => prev.filter((x) => x !== s))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex', padding: 0 }}>
                      <X size={10} strokeWidth={2.5} />
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  placeholder="e.g. Python, Research, Editing"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                  style={{ flex: 1 }}
                />
                <button type="button" className="btn" onClick={addSkill} disabled={!skillInput.trim()} style={{ gap: 6 }}>
                  <Plus size={14} strokeWidth={2} /> Add
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            {saved && <span style={{ fontSize: 13, color: 'var(--status-completed)', alignSelf: 'center' }}>Saved ✓</span>}
            <button type="submit" className="btn btn--game" disabled={saving || !name.trim()} style={{ gap: 6, height: 44, paddingInline: 24 }}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>

          {/* Sign out */}
          <div className="game-panel" style={{ padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>Sign out</div>
              <div className="ss-caption" style={{ fontSize: 12 }}>You'll need to sign in again</div>
            </div>
            <button type="button" className="btn" style={{ gap: 6, color: 'var(--urgency-high)', borderColor: 'color-mix(in oklab, var(--urgency-high) 30%, transparent)' }} onClick={handleSignOut}>
              <LogOut size={16} strokeWidth={1.6} /> Sign out
            </button>
          </div>
        </div>
      </form>
    </div>
  );

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <TopBar mobile title="Profile" />
        {content}
        <BottomTabs />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        <TopBar title="Profile" subtitle="Your RPG character card" />
        {content}
      </main>
    </div>
  );
}
