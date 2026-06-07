// AI suggestions are still seeded as mock data (AI task-split is not yet wired to a real model)
import type { AISuggestion } from '../types';

export const AI_SUGGESTIONS: AISuggestion[] = [
  { id: 's1', task: 'Background & literature review',        reason: 'Strong Research + Writing skill match',          assignee: '', marks: 20, accepted: false },
  { id: 's2', task: 'Implement the core simulation/model',   reason: 'Coding history — best fit for implementation',   assignee: '', marks: 30, accepted: false },
  { id: 's3', task: 'Run experiments & generate plots',      reason: 'Statistical analysis background fits well',      assignee: '', marks: 20, accepted: false },
  { id: 's4', task: 'Analysis & interpretation of results',  reason: 'Strong on technical writing and Editing',        assignee: '', marks: 20, accepted: false },
  { id: 's5', task: 'Final polish, formatting & references', reason: 'Volunteers to own integration / formatting',     assignee: '', marks: 10, accepted: false },
];
