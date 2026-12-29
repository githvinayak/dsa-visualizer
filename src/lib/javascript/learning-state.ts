import type { LabState } from '@/lib/progress/types';

export type LearningState = NonNullable<LabState['jsLearning']>;
export type TopicStatus = 'not-started' | 'in-progress' | 'completed';

export function emptyLearning(): LearningState {
  return { statuses: {}, drafts: {}, revision: '', missed: [], skills: {}, weak: {}, routine: {} };
}

export function setLearningStatus(current: LearningState, id: string, status: TopicStatus): LearningState {
  const statuses = { ...current.statuses };
  if (status === 'not-started') delete statuses[id];
  else statuses[id] = status;
  return { ...current, statuses };
}

export function toggleLearningItem(current: LearningState, group: 'skills' | 'routine', id: string, item: string): LearningState {
  const list = current[group]?.[id] ?? [];
  return { ...current, [group]: { ...current[group], [id]: list.includes(item) ? list.filter((v) => v !== item) : [...list, item] } };
}
