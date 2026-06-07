import { supabase } from '../lib/supabase';
import type { AISuggestion } from '../types';

export interface TaskSplitInput {
  assignmentTitle: string;
  assignmentDescription?: string;
  totalMarks: number;
  memberIds: string[];
  memberNames: string[];
  pdfText?: string;
}

/**
 * Ask Groq (via the ai-task-split Edge Function) to split an assignment
 * into tasks and distribute them across team members.
 */
export async function generateTaskSplit(input: TaskSplitInput): Promise<AISuggestion[]> {
  const { data, error } = await supabase.functions.invoke('ai-task-split', {
    body: input,
  });

  if (error) throw new Error(error.message ?? 'AI task split failed');
  if (!data?.tasks) throw new Error('No tasks returned from AI');

  return data.tasks as AISuggestion[];
}

/**
 * PDF analysis — requires text extraction before AI processing.
 * Deferred to a future build (needs Supabase Storage + PDF-to-text pipeline).
 */
export async function analyzePDF(_file: File): Promise<void> {
  await new Promise((r) => setTimeout(r, 400));
}
