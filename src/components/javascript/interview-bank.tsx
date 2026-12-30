'use client';

import { useState } from 'react';
import { topicBank } from '@/data/javascript/topic-bank';
import { useProgress } from '@/lib/progress/progress-context';
import { panelButton as button, panelField as field } from './exercise-panel';
import { matchesPrediction } from '@/lib/javascript/timing';
import { terminologyReview } from '@/lib/javascript/terminology';

const rubric = ['Conceptual understanding', 'Technical terminology', 'Output prediction', 'Implementation reasoning', 'Debugging accuracy', 'Interview communication'];

export function InterviewBank({ initialTopic = 0 }: { initialTopic?: number }) {
  const [topic, setTopic] = useState(initialTopic);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState('');
  const [prediction, setPrediction] = useState('');
  const [explanation, setExplanation] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ratings, setRatings] = useState<string[]>([]);
  const { updateJsLearning } = useProgress();
  const question = topicBank[topic].questions[index];
  const cautions = terminologyReview(explanation);
  function reset() { setChoice(''); setPrediction(''); setExplanation(''); setSubmitted(false); setRatings([]); }
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Interview question bank</h2>
    <label className="block font-bold">Roadmap topic
      <select className={`${field} mt-1`} value={topic} onChange={(e) => { setTopic(Number(e.target.value)); setIndex(0); reset(); }}>
        {topicBank.map((t, i) => <option key={t.topic} value={i}>{i + 1}. {t.topic}</option>)}
      </select>
    </label>
    <article className="brutal-border space-y-4 bg-card p-5 shadow-brutal">
      <p className="font-mono text-xs uppercase">{question.type} · {question.level} · {index + 1} / 8</p>
      <h3 className="text-xl font-bold">{question.type}</h3>
      {['Predict output', 'Find the bug'].includes(question.type)
        ? <pre className="overflow-auto border-2 border-ink bg-paper p-3 text-sm">{question.prompt}</pre>
        : <p>{question.prompt}</p>}
      {'options' in question && question.options && <div className="flex flex-col gap-2">{question.options.map((option) =>
        <button key={option} className={`${button} justify-start ${choice === option ? 'bg-yellow' : ''}`} onClick={() => { setChoice(option); setSubmitted(false); }}>{option}</button>
      )}</div>}
      {'expected' in question && <label className="block font-bold">Predicted output
        <input className={`${field} mt-1`} value={prediction} onChange={(e) => { setPrediction(e.target.value); setSubmitted(false); }} />
      </label>}
      <label className="block font-bold">Your explanation
        <textarea className={`${field} mt-1`} placeholder="Describe what happens and why" value={explanation} onChange={(e) => { setExplanation(e.target.value); setSubmitted(false); }} />
      </label>
      <button className={button} disabled={!explanation.trim() || ('options' in question && !choice) || ('expected' in question && !prediction.trim())} onClick={() => {
        setSubmitted(true);
        if ((question.type === 'MCQ' && choice !== question.model) || (typeof question.expected === 'string' && !matchesPrediction(prediction, question.expected))) {
          updateJsLearning((current) => ({ ...current, missed: [...new Set([...current.missed, `${topicBank[topic].topic} · ${question.prompt}`])].slice(-100) }));
        }
      }}>Review answer</button>
      {submitted && <div className="space-y-3 border-l-[3px] border-ink pl-3">
        {question.type === 'MCQ' && <p className="font-bold">{choice === question.model ? 'Choice correct.' : 'Choice incorrect.'}</p>}
        {typeof question.expected === 'string' && <p className="font-bold">{matchesPrediction(prediction, question.expected) ? 'Prediction correct.' : `Expected: ${question.expected}`}</p>}
        <p><strong>Model and reasoning</strong> · {question.model}</p>
        {cautions.map((c) => <p key={c} className="text-sm"><strong>Terminology check</strong> · {c}</p>)}
        <p className="text-sm">Compare your explanation with the mechanism. A correct choice or output alone does not establish understanding; these checks are for self-review, not automated grading.</p>
        {rubric.map((r) => <label key={r} className="flex gap-2"><input type="checkbox" checked={ratings.includes(r)} onChange={() => setRatings(ratings.includes(r) ? ratings.filter((v) => v !== r) : [...ratings, r])} />{r}</label>)}
        <p className="text-sm">Follow-up · {topicBank[topic].questions[(index + 1) % 8].prompt}</p>
        <button className={button} onClick={() => updateJsLearning((current) => ({
          ...current, missed: [...new Set([...current.missed, `${topicBank[topic].topic} · ${question.prompt}`])].slice(-100),
        }))}>Mark for revision</button>
      </div>}
      <div className="flex gap-2">
        <button className={button} disabled={index === 0} onClick={() => { setIndex(index - 1); reset(); }}>Previous</button>
        <button className={button} disabled={!submitted || index === 7} onClick={() => { setIndex(index + 1); reset(); }}>Next question</button>
      </div>
    </article>
  </section>;
}
