import { useState, useRef } from 'react';
import { Sparkles, Upload, RotateCcw } from 'lucide-react';
import * as pdfjs from 'pdfjs-dist';
import { supabase } from '../../lib/supabase';

// jsdelivr mirrors npm directly — cdnjs doesn't carry every pdfjs version.
// pdfjs v4+ uses .mjs extension for the worker file.
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFCardProps {
  assignmentId?: string;
  pdfUrl?: string;
  fileName?: string;
  onUpload: (file: File, extractedText: string, storagePath: string) => void;
  analyzing?: boolean;
}

async function extractText(file: File): Promise<{ text: string; pageCount: number }> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const pageCount = pdf.numPages;
  const parts: string[] = [];
  for (let i = 1; i <= Math.min(pageCount, 15); i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = (content.items as { str?: string }[])
      .map((it) => it.str ?? '')
      .join(' ');
    parts.push(pageText);
  }
  return { text: parts.join('\n\n'), pageCount };
}

export function PDFCard({ assignmentId, pdfUrl, fileName: initFileName, onUpload, analyzing = false }: PDFCardProps) {
  const [stage, setStage] = useState<'idle' | 'processing' | 'done'>(pdfUrl ? 'done' : 'idle');
  const [fileName, setFileName] = useState(initFileName ?? '');
  const [pageCount, setPageCount] = useState(0);
  const [fileSize, setFileSize] = useState('');
  const [progressLabel, setProgressLabel] = useState('');
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function processFile(file: File) {
    if (file.type !== 'application/pdf') { setError('Please upload a PDF file.'); return; }
    setError('');
    setStage('processing');
    setFileName(file.name);
    setFileSize(`${(file.size / 1024 / 1024).toFixed(1)} MB`);
    setProgressLabel('Extracting text…');

    try {
      const { text, pageCount: pages } = await extractText(file);
      setPageCount(pages);

      setProgressLabel('Uploading to storage…');
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${assignmentId ?? 'tmp'}/${Date.now()}_${safeName}`;
      const { error: upErr } = await supabase.storage
        .from('assignment-pdfs')
        .upload(path, file, { upsert: true, contentType: 'application/pdf' });
      if (upErr) throw new Error(upErr.message);

      setStage('done');
      setProgressLabel('');
      onUpload(file, text, path);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
      setStage('idle');
    }
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file) processFile(file);
  }

  /* ── Uploaded state ─────────────────────────────────────────────────────── */
  if (stage === 'done') {
    return (
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 14, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12 }}>
        <div style={{ width: 44, height: 56, borderRadius: 6, background: 'linear-gradient(135deg, #C0584F 0%, #8F4F6B 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
          PDF
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileName}</div>
          <div className="ss-caption" style={{ fontSize: 12, marginTop: 2 }}>
            {pageCount > 0 ? `${pageCount} pages` : ''}
            {pageCount > 0 && fileSize ? ' · ' : ''}
            {fileSize}
          </div>
          {analyzing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, color: 'var(--accent)' }}>
              <Sparkles size={14} strokeWidth={1.6} />
              <span style={{ fontSize: 12, fontWeight: 500 }}>AI is analyzing the spec…</span>
              <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--border)', overflow: 'hidden', maxWidth: 120 }}>
                <div style={{ height: '100%', width: '62%', background: 'var(--accent)', borderRadius: 2 }} />
              </div>
            </div>
          )}
        </div>
        <button className="btn btn--sm btn--ghost" style={{ gap: 6, flexShrink: 0 }} onClick={() => { setStage('idle'); setFileName(''); }}>
          <RotateCcw size={13} strokeWidth={1.6} /> Re-upload
        </button>
        <input ref={inputRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }} />
      </div>
    );
  }

  /* ── Processing state ───────────────────────────────────────────────────── */
  if (stage === 'processing') {
    return (
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 14, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12 }}>
        <div style={{ width: 44, height: 56, borderRadius: 6, background: 'linear-gradient(135deg, #C0584F 0%, #8F4F6B 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
          PDF
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileName}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, color: 'var(--accent)' }}>
            <Sparkles size={14} strokeWidth={1.6} />
            <span style={{ fontSize: 12 }}>{progressLabel}</span>
            <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--border)', overflow: 'hidden', maxWidth: 140 }}>
              <div style={{
                height: '100%', background: 'var(--accent)', borderRadius: 2,
                width: progressLabel.startsWith('Upload') ? '75%' : '40%',
                transition: 'width 0.5s ease',
              }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Drop zone (idle) ───────────────────────────────────────────────────── */
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
      style={{
        padding: 28, borderRadius: 12, cursor: 'pointer', textAlign: 'center',
        border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border)'}`,
        background: dragOver ? 'var(--accent-tint)' : 'var(--bg-surface)',
        transition: 'border-color 150ms, background 150ms',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
        userSelect: 'none',
      }}
    >
      <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent-tint)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Upload size={20} strokeWidth={1.6} color="var(--accent)" />
      </div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600 }}>Upload assignment PDF</div>
        <div className="ss-caption" style={{ marginTop: 4 }}>Drag & drop or click to browse · AI will analyze it</div>
      </div>
      {error && <div style={{ fontSize: 12, color: 'var(--urgency-high)' }}>{error}</div>}
      <input ref={inputRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }} />
    </div>
  );
}
