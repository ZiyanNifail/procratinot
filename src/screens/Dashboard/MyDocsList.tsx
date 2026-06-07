import { ArrowRight, FileText, ExternalLink } from 'lucide-react';
import type { Task } from '../../types';

interface MyDocsListProps {
  tasks: Task[];
  limit?: number;
}

const STATUS_LABELS: Record<string, string> = {
  notread: 'Not read',
  progress: 'In progress',
  completed: 'Completed',
};

export function MyDocsList({ tasks, limit = 5 }: MyDocsListProps) {
  const rows = tasks.slice(0, limit);

  return (
    <div className="glass" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ padding: '18px 20px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="ss-micro">My documents</div>
          <div className="ss-h2" style={{ marginTop: 2 }}>Your delegated tasks</div>
        </div>
        <button className="btn btn--sm btn--ghost" style={{ gap: 6 }}>
          View all <ArrowRight size={14} strokeWidth={1.6} />
        </button>
      </div>
      {rows.length === 0 ? (
        <div style={{ padding: '16px 20px', color: 'var(--text-muted)', fontSize: 13, fontStyle: 'italic' }}>
          No tasks assigned yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rows.map((t) => (
            <div key={t.id} className="row-hover" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderTop: '1px solid var(--border)', cursor: 'pointer' }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-tint)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', flexShrink: 0 }}>
                <FileText size={16} strokeWidth={1.6} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</div>
                <div className="ss-caption" style={{ fontSize: 12 }}>{t.marks} marks</div>
              </div>
              <span className={`pill pill--${t.status}`} style={{ gap: 6 }}>
                <span className={`dot dot--${t.status}`} />
                {STATUS_LABELS[t.status]}
              </span>
              {t.doc_url && <ExternalLink size={14} strokeWidth={1.6} color="var(--text-muted)" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
