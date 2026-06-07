import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Loader } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useAssignments } from '../../hooks/useAssignments';
import { useGroupMembers } from '../../hooks/useGroupMembers';
import { Sidebar } from '../../components/Sidebar';
import { BottomTabs } from '../../components/BottomTabs';
import { ProgressRing } from '../../components/ProgressRing';
import { UrgencyPill } from '../../components/Pill';
import { Avatar } from '../../components/Avatar';
import { MembersProvider } from '../../contexts/MembersContext';
import { Stepper } from './Stepper';
import { PDFCard } from './PDFCard';
import { SuggestionCard } from './SuggestionCard';
import { DelegationPanel } from './DelegationPanel';
import { generateTaskSplit } from '../../services/ai';
import type { AISuggestion } from '../../types';

export default function AssignmentScreen() {
  const isMobile = useIsMobile();
  if (isMobile) return <MobileAssignment />;
  return <DesktopAssignment />;
}

function DesktopAssignment() {
  const { groupId, assignmentId } = useParams();
  const navigate = useNavigate();
  const { assignments } = useAssignments(groupId);
  const { members, membersMap } = useGroupMembers(groupId);
  const a = assignments.find((x) => x.id === assignmentId) ?? assignments[0];
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const pdfTextRef = useRef('');

  const runAI = useCallback(async () => {
    if (!a || members.length === 0) return;
    setAiLoading(true);
    setAiError('');
    try {
      const tasks = await generateTaskSplit({
        assignmentTitle: a.title,
        assignmentDescription: a.description,
        totalMarks: a.marks,
        memberIds: members.map((m) => m.id),
        memberNames: members.map((m) => m.name.split(' ')[0]),
        pdfText: pdfTextRef.current || undefined,
      });
      setSuggestions(tasks);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI failed — check GROQ_API_KEY in Supabase Edge Function secrets.');
    } finally {
      setAiLoading(false);
    }
  }, [a, members]);

  // Auto-generate on first load once we have assignment + members
  useEffect(() => {
    if (a && members.length > 0 && suggestions.length === 0 && !aiLoading) {
      runAI();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a?.id, members.length]);

  async function handlePdfUpload(_file: File, text: string) {
    pdfTextRef.current = text;
    runAI();
  }

  if (!a) {
    return (
      <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
        <Sidebar />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          Loading assignment…
        </main>
      </div>
    );
  }

  function accept(id: string) {
    setSuggestions((s) => s.map((x) => x.id === id ? { ...x, accepted: true } : x));
  }

  return (
    <MembersProvider members={members} membersMap={membersMap}>
      <div style={{ display: 'flex', flex: 1, padding: 24, gap: 20, overflow: 'hidden' }}>
        <Sidebar />
        <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
          {/* Breadcrumb */}
          <div className="glass" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn btn--icon btn--ghost" onClick={() => navigate(`/groups/${groupId}`)}><ArrowLeft size={18} strokeWidth={1.6} /></button>
            <div className="ss-caption" style={{ fontSize: 12 }}>Group Workspace · Assignment</div>
          </div>

          {/* Header */}
          <div className="glass" style={{ padding: 24 }}>
            <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <UrgencyPill urgency={a.urgency} />
                  <span className="ss-caption">{a.marks} marks</span>
                </div>
                <div className="ss-display">{a.title}</div>
                {a.description && (
                  <div className="ss-body" style={{ color: 'var(--text-secondary)', marginTop: 6 }}>{a.description}</div>
                )}
                <div style={{ display: 'flex', gap: 24, marginTop: 14, alignItems: 'center' }}>
                  <div>
                    <div className="ss-micro">Due</div>
                    <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{a.dueDisplay ?? 'No due date'}</div>
                  </div>
                  <div className="div" style={{ width: 1, height: 32 }} />
                  <div>
                    <div className="ss-micro">Total marks</div>
                    <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{a.marks}</div>
                  </div>
                  <div className="div" style={{ width: 1, height: 32 }} />
                  <div>
                    <div className="ss-micro">Members</div>
                    <div style={{ marginTop: 4, display: 'flex', gap: -8 }}>
                      {members.slice(0, 4).map((m) => <Avatar key={m.id} profile={m} size="sm" />)}
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <ProgressRing value={a.progress} size={104} stroke={9} />
                <div className="ss-caption">Overall progress</div>
              </div>
            </div>
            <div style={{ marginTop: 20, padding: 16, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12 }}>
              <Stepper step={suggestions.some((s) => s.accepted) ? 2 : 1} />
            </div>
          </div>

          {/* Two columns */}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16, minHeight: 0, overflow: 'hidden' }}>
            <div className="glass ss-scroll" style={{ padding: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div className="ss-micro">Spec</div>
                <div className="ss-h2" style={{ marginTop: 4, marginBottom: 12 }}>Assignment PDF</div>
                <PDFCard
                  assignmentId={a.id}
                  pdfUrl={a.pdf_url}
                  fileName={pdfFileName}
                  onUpload={(file, text) => { setPdfFileName(file.name); handlePdfUpload(file, text); }}
                  analyzing={aiLoading && !!pdfTextRef.current}
                />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <div className="ss-micro" style={{ color: 'var(--accent)' }}>AI suggestions · review</div>
                    <div className="ss-h2" style={{ marginTop: 4 }}>Proposed task split</div>
                  </div>
                  <button className="btn btn--sm btn--ghost" style={{ gap: 6 }} onClick={runAI} disabled={aiLoading}>
                    {aiLoading ? <Loader size={14} strokeWidth={1.6} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={14} strokeWidth={1.6} />}
                    {aiLoading ? 'Thinking…' : 'Re-analyze'}
                  </button>
                </div>
                {aiError && (
                  <div style={{ fontSize: 11, color: 'var(--urgency-high)', padding: '8px 12px', border: '1px solid var(--urgency-high)', marginBottom: 10 }}>
                    ⚠️ {aiError}
                  </div>
                )}
                {aiLoading && suggestions.length === 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 16, color: 'var(--text-muted)', fontSize: 13 }}>
                    <Loader size={16} strokeWidth={1.6} style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />
                    Asking Groq to split your assignment…
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {suggestions.map((s) => (
                      <SuggestionCard key={s.id} suggestion={s} onAccept={() => accept(s.id)} />
                    ))}
                  </div>
                )}
              </div>
            </div>
            <DelegationPanel suggestions={suggestions} totalMarks={a.marks} assignmentId={a.id} />
          </div>
        </main>
      </div>
    </MembersProvider>
  );
}

function MobileAssignment() {
  const { groupId, assignmentId } = useParams();
  const navigate = useNavigate();
  const { assignments } = useAssignments(groupId);
  const { members, membersMap } = useGroupMembers(groupId);
  const a = assignments.find((x) => x.id === assignmentId) ?? assignments[0];
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const runAI = useCallback(async () => {
    if (!a || members.length === 0) return;
    setAiLoading(true);
    setAiError('');
    try {
      const tasks = await generateTaskSplit({
        assignmentTitle: a.title,
        assignmentDescription: a.description,
        totalMarks: a.marks,
        memberIds: members.map((m) => m.id),
        memberNames: members.map((m) => m.name.split(' ')[0]),
        pdfText: undefined,
      });
      setSuggestions(tasks);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI failed — check GROQ_API_KEY in Supabase Edge Function secrets.');
    } finally {
      setAiLoading(false);
    }
  }, [a, members]);

  useEffect(() => {
    if (a && members.length > 0 && suggestions.length === 0 && !aiLoading) {
      runAI();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a?.id, members.length]);

  if (!a) return null;

  return (
    <MembersProvider members={members} membersMap={membersMap}>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', paddingBottom: 80 }}>
        <div className="glass" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none', flexShrink: 0 }}>
          <button className="btn btn--icon btn--ghost" style={{ width: 32, height: 32 }} onClick={() => navigate(`/groups/${groupId}`)}>
            <ArrowLeft size={16} strokeWidth={1.6} />
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="ss-caption" style={{ fontSize: 11 }}>Assignment</div>
            <div style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
          </div>
          <UrgencyPill urgency={a.urgency} />
        </div>

        <div className="ss-scroll" style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="glass" style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
            <ProgressRing value={a.progress} size={64} stroke={6} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="ss-h2" style={{ fontSize: 15 }}>{a.title}</div>
              <div className="ss-caption" style={{ marginTop: 4 }}>{a.dueDisplay ?? 'No due date'}</div>
              <div style={{ marginTop: 6 }}><span className="ss-caption">· {a.marks} marks</span></div>
            </div>
          </div>

          {aiError && (
            <div style={{ fontSize: 11, color: 'var(--urgency-high)', padding: '8px 12px', border: '1px solid var(--urgency-high)' }}>
              ⚠️ {aiError}
            </div>
          )}
          {aiLoading && suggestions.length === 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, color: 'var(--text-muted)', fontSize: 12 }}>
              <Loader size={14} strokeWidth={1.6} style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />
              Asking Groq to split tasks…
            </div>
          )}
          <DelegationPanel suggestions={suggestions} totalMarks={a.marks} assignmentId={a.id} />
        </div>
        <BottomTabs />
      </div>
    </MembersProvider>
  );
}
