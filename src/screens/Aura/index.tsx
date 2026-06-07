import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAuraConfig } from '../../hooks/useAuraConfig';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useXP } from '../../contexts/XPContext';
import { Sidebar } from '../../components/Sidebar';
import { BottomTabs } from '../../components/BottomTabs';
import { TopBar } from '../../components/TopBar';
import { AuraCompanion } from '../../components/AuraCompanion';
import { XPBar } from '../../components/XPBar';
import type { AuraConfig } from '../../types';

const AURA_TYPES: { id: AuraConfig['aura_type']; label: string; color: string; emoji: string }[] = [
  { id: 'air',   label: 'Air',   color: '#7EB8F7', emoji: '💨' },
  { id: 'fire',  label: 'Fire',  color: '#F5A623', emoji: '🔥' },
  { id: 'water', label: 'Water', color: '#4EC9B0', emoji: '💧' },
  { id: 'earth', label: 'Earth', color: '#8DB35A', emoji: '🌿' },
];

const COLOR_PRESETS = ['#7EB8F7', '#F5A623', '#4EC9B0', '#8DB35A', '#C8A0F0', '#F07070', '#FFD700', '#A0D8EF'];

export default function AuraScreen() {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const { config, loading, updateAura } = useAuraConfig(user?.id);
  const { level, levelProgress, xpToNext, xp } = useXP();
  const navigate = useNavigate();

  const [draft, setDraft] = useState<Partial<AuraConfig>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const merged: AuraConfig | null = config ? { ...config, ...draft } : null;

  function set<K extends keyof AuraConfig>(key: K, val: AuraConfig[K]) {
    setDraft((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSave() {
    if (!config || Object.keys(draft).length === 0) return;
    setSaving(true);
    await updateAura(draft);
    setDraft({});
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const content = (
    <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '16px 16px 120px' : 24 }}>
      <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 24 }}>

        {/* Left — live preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', minWidth: isMobile ? undefined : 260 }}>
          <div className="game-panel" style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: '100%' }}>
            <div className="game-banner" style={{ fontSize: 14 }}>
              {merged?.aura_name ?? 'Aura'}
            </div>
            {loading ? (
              <div style={{ height: 160, display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>Loading…</div>
            ) : (
              <AuraCompanion config={merged} size="lg" dialogue="Ready to study? Let's go!" />
            )}
          </div>

          {/* Aura XP (mirrors player) */}
          <div className="game-panel" style={{ padding: 16, width: '100%' }}>
            <div className="ss-micro" style={{ marginBottom: 10 }}>Companion level</div>
            <XPBar level={level} xp={xp} xpToNext={xpToNext} levelProgress={levelProgress} />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
              Levels up with you!
            </div>
          </div>
        </div>

        {/* Right — customisation controls */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Name */}
          <div className="game-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="ss-micro">Companion name</div>
            <input
              className="input"
              value={draft.aura_name ?? config?.aura_name ?? ''}
              onChange={(e) => set('aura_name', e.target.value)}
              placeholder="Name your companion"
              style={{ background: 'rgba(255,235,180,0.06)', borderColor: 'rgba(212,175,55,0.3)', color: 'var(--text-primary)' }}
            />
          </div>

          {/* Type */}
          <div className="game-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="ss-micro">Aura type</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {AURA_TYPES.map((t) => {
                const active = (draft.aura_type ?? config?.aura_type) === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => { set('aura_type', t.id); set('color', t.color); }}
                    style={{
                      flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                      padding: '10px 8px', borderRadius: 10, cursor: 'pointer', border: 'none',
                      background: active ? `${t.color}22` : 'rgba(255,235,180,0.04)',
                      outline: active ? `2px solid ${t.color}66` : '1px solid rgba(212,175,55,0.2)',
                      transition: 'all 150ms ease-out',
                    }}
                  >
                    <span style={{ fontSize: 20 }}>{t.emoji}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: active ? t.color : 'var(--text-secondary)' }}>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color */}
          <div className="game-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="ss-micro">Aura color</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {COLOR_PRESETS.map((c) => {
                const active = (draft.color ?? config?.color) === c;
                return (
                  <button
                    key={c}
                    onClick={() => set('color', c)}
                    style={{
                      width: 28, height: 28, borderRadius: 8, background: c,
                      border: 'none', cursor: 'pointer',
                      outline: active ? `2px solid ${c}` : 'none',
                      outlineOffset: 2,
                      boxShadow: active ? `0 0 8px ${c}80` : 'none',
                    }}
                  />
                );
              })}
              <input
                type="color"
                value={draft.color ?? config?.color ?? '#7EB8F7'}
                onChange={(e) => set('color', e.target.value)}
                style={{ width: 28, height: 28, borderRadius: 8, border: 'none', padding: 0, cursor: 'pointer', background: 'transparent' }}
                title="Custom color"
              />
            </div>
          </div>

          {/* Particle intensity */}
          <div className="game-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="ss-micro">Particle intensity</div>
              <span className="lvl-badge">{draft.particle_intensity ?? config?.particle_intensity ?? 50}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={10}
              value={draft.particle_intensity ?? config?.particle_intensity ?? 50}
              onChange={(e) => set('particle_intensity', Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--game-gold)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
              <span>Calm</span><span>Intense</span>
            </div>
          </div>

          {/* Save */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            {saved && <span style={{ fontSize: 13, color: 'var(--status-completed)', alignSelf: 'center' }}>Saved ✓</span>}
            <button
              className="btn btn--game"
              style={{ gap: 8, height: 44, paddingInline: 24 }}
              onClick={handleSave}
              disabled={saving || Object.keys(draft).length === 0}
            >
              <Save size={16} strokeWidth={1.6} />
              {saving ? 'Saving…' : 'Save companion'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 16px 0' }}>
          <button className="btn btn--ghost btn--icon" onClick={() => navigate(-1)}><ArrowLeft size={18} strokeWidth={1.6} /></button>
          <div className="game-banner" style={{ fontSize: 18 }}>Aura Companion</div>
        </div>
        {content}
        <BottomTabs />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        <TopBar title="Aura Companion" subtitle="Customize your study buddy" />
        {content}
      </main>
    </div>
  );
}
