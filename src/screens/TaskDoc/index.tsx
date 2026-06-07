import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bold, Italic, Underline, AlignLeft, List } from 'lucide-react';

export default function TaskDocScreen() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('Untitled Document');
  const [content, setContent] = useState('');
  const [saved, setSaved] = useState(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load title from meta + content from localStorage on mount
  useEffect(() => {
    const meta = localStorage.getItem(`taskdoc_${taskId}_meta`);
    if (meta) {
      try {
        const { title: t } = JSON.parse(meta);
        if (t) setTitle(t);
      } catch { /* ignore */ }
    }
    const saved = localStorage.getItem(`taskdoc_${taskId}_content`);
    if (saved) setContent(saved);
  }, [taskId]);

  // Auto-save content with debounce
  function handleContentChange(val: string) {
    setContent(val);
    setSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      localStorage.setItem(`taskdoc_${taskId}_content`, val);
      setSaved(true);
    }, 800);
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F8F9FA', display: 'flex', flexDirection: 'column', fontFamily: 'Arial, sans-serif' }}>

      {/* Chrome bar — mimics Google Docs header */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E0E0E0', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 10 }}>
        <button
          onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#5F6368', fontSize: 14, padding: '4px 8px', borderRadius: 4 }}
        >
          <ArrowLeft size={16} strokeWidth={1.6} />
          Back
        </button>

        <div style={{ width: 1, height: 24, background: '#E0E0E0' }} />

        {/* Docs-style icon */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 28, height: 32, background: '#4285F4', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fff' }}>W</span>
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{
              border: 'none', outline: 'none', fontSize: 18, fontWeight: 500,
              color: '#202124', background: 'transparent', minWidth: 200, maxWidth: 480,
              padding: '2px 4px', borderRadius: 4,
            }}
            onFocus={(e) => (e.target.style.background = '#F1F3F4')}
            onBlur={(e) => (e.target.style.background = 'transparent')}
          />
        </div>

        <div style={{ flex: 1 }} />

        <span style={{ fontSize: 12, color: saved ? '#5F6368' : '#FBBC05' }}>
          {saved ? '✓ Auto-saved' : 'Saving…'}
        </span>

        <button style={{ background: '#4285F4', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 20px', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
          Share
        </button>
      </div>

      {/* Toolbar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E8EAED', padding: '4px 72px', display: 'flex', gap: 2, alignItems: 'center' }}>
        {[
          { Icon: Bold,      label: 'Bold' },
          { Icon: Italic,    label: 'Italic' },
          { Icon: Underline, label: 'Underline' },
          { Icon: AlignLeft, label: 'Align left' },
          { Icon: List,      label: 'Bullet list' },
        ].map(({ Icon, label }) => (
          <button
            key={label}
            title={label}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 4, color: '#3C4043', display: 'flex', alignItems: 'center' }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#F1F3F4')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'none')}
          >
            <Icon size={16} strokeWidth={1.6} />
          </button>
        ))}

        <div style={{ width: 1, height: 20, background: '#E0E0E0', margin: '0 4px' }} />

        {/* Font size selector (visual) */}
        <select style={{ border: '1px solid #E0E0E0', borderRadius: 4, padding: '2px 4px', fontSize: 13, color: '#3C4043', background: '#fff', cursor: 'pointer' }}>
          <option>11</option><option>12</option><option selected>14</option><option>18</option><option>24</option>
        </select>
      </div>

      {/* Page */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '32px 16px 64px', overflowY: 'auto' }}>
        <div style={{
          width: '100%', maxWidth: 816,
          background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)',
          padding: '96px 96px 120px',
          minHeight: 1056,
        }}>
          <textarea
            autoFocus
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder={`Start writing your work for "${title}" here…\n\nThis document is saved locally in your browser.`}
            style={{
              width: '100%', minHeight: 800,
              border: 'none', outline: 'none', resize: 'none',
              fontSize: 14, lineHeight: 1.6,
              fontFamily: 'Arial, sans-serif',
              color: '#202124',
              background: 'transparent',
            }}
          />
        </div>
      </div>
    </div>
  );
}
