'use client';

import { useState } from 'react';
import { revisionChallenges } from '@/data/javascript/curriculum/revision';
import { jsTopics } from '@/data/javascript/topics';
import { useProgress } from '@/lib/progress/progress-context';
import { panelButton, panelField } from './exercise-panel';

const categories = ['Incorrect assumption', 'Terminology', 'Implementation mistake', 'Prediction pattern', 'Concept to revise'];

export function CrossTopicRevision({ open }: { open: (index: number) => void }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [category, setCategory] = useState(categories[0]);
  const [note, setNote] = useState('');
  const { state, updateJsLearning } = useProgress();
  const [title, topics, prompt, model] = revisionChallenges[index];
  function saveNote() {
    if (!note.trim()) return;
    const entry = '\n' + category + ' · ' + title + '\n' + note.trim() + '\n';
    updateJsLearning((current) => ({ ...current, revision: (current.revision + entry).slice(-20000) }));
    setNote('');
  }
  return <section className="space-y-3 border-[3px] border-ink bg-card p-4">
    <h3 className="text-xl font-bold">Cross-topic revision</h3>
    <select aria-label="Revision challenge" className={panelField} value={index} onChange={(e) => {
      setIndex(Number(e.target.value)); setAnswer(''); setRevealed(false);
    }}>{revisionChallenges.map(([name], i) => <option key={name} value={i}>{name}</option>)}</select>
    <div className="flex flex-wrap gap-2">{topics.map((i) => <button key={i} className={panelButton} onClick={() => open(i)}>{jsTopics[i].title}</button>)}</div>
    <p className="font-bold">{prompt}</p>
    <textarea aria-label="Your explanation" className={panelField} value={answer} onChange={(e) => { setAnswer(e.target.value); setRevealed(false); }} />
    <button className={panelButton} disabled={!answer.trim()} onClick={() => setRevealed(true)}>Compare explanation</button>
    {revealed && <p className="border-l-2 border-ink pl-3"><strong>Model</strong> · {model}</p>}
    <label className="block font-bold">Revision category
      <select className={panelField} value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
    </label>
    <textarea aria-label="Revision note" className={panelField} placeholder="Record the specific mistake or concept to revisit" value={note} onChange={(e) => setNote(e.target.value.slice(0, 1000))} />
    <button className={panelButton} disabled={!note.trim()} onClick={saveNote}>Save revision note</button>
    {state.jsLearning?.revision && <p className="text-sm">Saved notes appear in the editable revision notes below.</p>}
  </section>;
}
