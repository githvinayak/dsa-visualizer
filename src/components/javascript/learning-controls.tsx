'use client';

import { useState } from 'react';
import { useProgress } from '@/lib/progress/progress-context';
import { todayISO } from '@/lib/progress/types';
import { panelButton, panelField } from './exercise-panel';
import { setLearningStatus, toggleLearningItem, type TopicStatus as Status } from '@/lib/javascript/learning-state';

const skills = [
  'Conceptual understanding',
  'Technical terminology',
  'Output prediction',
  'Implementation',
  'Debugging',
  'Interview communication',
];
const routine = ['Concept study and notes', 'Output prediction and tracing', 'Implementation or debugging', 'Interview explanation practice'];

export function LearningControls({ id }: { id: string }) {
  const { state, updateJsLearning } = useProgress();
  const learning = state.jsLearning;
  const selected = learning?.skills?.[id] ?? [];
  const weak = learning?.weak?.[id] ?? '';
  return <section className="space-y-3 border-[3px] border-ink bg-card p-4">
    <h3 className="text-xl font-bold">Competency review</h3>
    <p className="text-sm text-ink-soft">Mark a competency only after you can demonstrate it without relying on the model answer. These are self-reviews, not automated mastery scores.</p>
    <div className="grid gap-2 sm:grid-cols-2">{skills.map((skill) => <label key={skill} className="flex items-center gap-2">
      <input type="checkbox" checked={selected.includes(skill)} onChange={() => updateJsLearning((current) => toggleLearningItem(current, 'skills', id, skill))} />{skill}
    </label>)}</div>
    <label className="block font-bold">Evidence / weak area
      <textarea className={`${panelField} mt-1`} value={weak} placeholder="Record what you got wrong, the edge case you missed, or the explanation you could not give."
        onChange={(e) => { const text = e.target.value.slice(0, 1000); updateJsLearning((current) => ({ ...current, weak: { ...current.weak, [id]: text } })); }} />
    </label>
  </section>;
}

export function DailyRoutine() {
  const { state, updateJsLearning } = useProgress();
  const [day] = useState(() => todayISO());
  const selected = state.jsLearning?.routine?.[day] ?? [];
  return <section className="space-y-3 border-[3px] border-ink bg-card p-4">
    <h3 className="text-xl font-bold">Practice record · {day}</h3>
    <p className="text-sm text-ink-soft">Record the practice you actually completed. There are no mandatory daily time quotas; prioritize the competency you need to improve.</p>
    <div className="grid gap-2 sm:grid-cols-2">{routine.map((activity) => <label key={activity} className="flex items-center gap-2">
      <input type="checkbox" checked={selected.includes(activity)} onChange={() => updateJsLearning((current) => toggleLearningItem(current, 'routine', day, activity))} />{activity}
    </label>)}</div>
  </section>;
}

export function TopicStatus({ index }: { index: number }) {
  const { state, updateJsLearning } = useProgress();
  const status = state.jsLearning?.statuses[String(index)] ?? 'not-started';
  return <label className="block font-bold">Study status (not a mastery score)
    <select className={`${panelField} mt-1`} value={status} onChange={(e) => {
      const value = e.target.value;
      if (value === 'not-started' || value === 'in-progress' || value === 'completed') {
        updateJsLearning((current) => setLearningStatus(current, String(index), value as Status));
      }
    }}>
      <option value="not-started">Not started</option><option value="in-progress">In progress</option><option value="completed">Study pass completed</option>
    </select>
  </label>;
}
