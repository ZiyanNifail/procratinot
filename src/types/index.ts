// ─── Display types ────────────────────────────────────────────────────────────
export type Theme = 'light' | 'game';
export type Urgency = 'low' | 'mid' | 'high';
export type TaskStatus = 'notread' | 'progress' | 'completed';
export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type MessageKind = 'msg' | 'system' | 'typing';
export type PomodoroMode = 'focus' | 'short' | 'long';

// ─── Domain types (match Supabase schema) ─────────────────────────────────────
export interface Profile {
  id: string;
  name: string;
  initials: string;
  color: string;
  skills: string[];
  email?: string;
  online: boolean;
  avatar_url?: string;
}

export interface Group {
  id: string;
  name: string;
  course: string;
  color: string;
  created_by?: string;
  // populated by hook joins
  memberIds: string[];
  memberCount: number;
}

export interface Assignment {
  id: string;
  group_id: string;
  title: string;
  description?: string;
  due_date?: string;     // ISO string
  urgency: Urgency;
  marks: number;
  progress: number;
  pdf_url?: string;
  created_by?: string;
  // computed display fields
  dueDisplay?: string;   // "Thu, Oct 24"
  dueIn?: string;        // "in 4 days"
  memberIds?: string[];
}

export interface Task {
  id: string;
  assignment_id: string;
  title: string;
  description?: string;
  assignee_id?: string;
  marks: number;
  due_date?: string;
  status: TaskStatus;
  doc_url?: string;
  created_at?: string;
}

export interface TaskApproval {
  task_id: string;
  approver_id: string;
  approved: boolean;
  comment?: string;
}

export interface ChatMessage {
  id: string;
  group_id: string;
  user_id?: string;
  kind: 'msg' | 'system';
  text: string;
  created_at: string;
  // populated by join
  profile?: Profile;
}

export interface AISuggestion {
  id: string;
  task: string;
  reason: string;
  assignee: string;   // profile id
  marks: number;
  accepted: boolean;
}

export interface PlayerStats {
  user_id: string;
  xp: number;
}

export interface AuraConfig {
  user_id: string;
  aura_name: string;
  aura_type: 'air' | 'fire' | 'water' | 'earth';
  color: string;
  particle_intensity: number;
}

export interface EarnedBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned_at: string;
}

export function calcLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / 50)) + 1;
}

export function xpForLevel(n: number): number {
  return (n - 1) ** 2 * 50;
}

export interface PomodoroState {
  mode: PomodoroMode;
  remaining: number;
  session: number;
  muted: boolean;
  running: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
export function formatDueDate(isoDate: string): string {
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatDueIn(isoDate: string): string {
  const diff = Math.ceil((new Date(isoDate).getTime() - Date.now()) / 86_400_000);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  return `in ${diff} days`;
}

export function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}
