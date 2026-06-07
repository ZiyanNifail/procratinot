import type { Urgency, TaskStatus } from '../types';

export type PillKind = Urgency | TaskStatus | 'accent';

interface PillProps {
  kind: PillKind;
  children: React.ReactNode;
  dot?: boolean;
}

export function Pill({ kind, children, dot = true }: PillProps) {
  return (
    <span className={`pill pill--${kind}`}>
      {dot && <span className={`dot dot--${kind}`} />}
      {children}
    </span>
  );
}

export function UrgencyPill({ urgency }: { urgency: Urgency }) {
  const labels: Record<Urgency, string> = { low: 'Low', mid: 'Mid', high: 'High' };
  return <Pill kind={urgency}>{labels[urgency]} urgency</Pill>;
}

export function StatusChip({ status }: { status: TaskStatus }) {
  const labels: Record<TaskStatus, string> = {
    notread: 'Not read',
    progress: 'In progress',
    completed: 'Completed',
  };
  return <Pill kind={status}>{labels[status]}</Pill>;
}
