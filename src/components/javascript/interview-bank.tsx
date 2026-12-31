'use client';

import { useState } from 'react';
import { topicBank } from '@/data/javascript/topic-bank';
import { useProgress } from '@/lib/progress/progress-context';
import { panelButton as button, panelField as field } from './exercise-panel';
import { matchesPrediction } from '@/lib/javascript/timing';
import { terminologyReview } from '@/lib/javascript/terminology';
import { toggleLearningItem } from '@/lib/javascript/learning-state';

const rubricByType: Record<string, string[]> = {
  'Predict output': ['Exact output', 'Evaluation order', 'Relevant language rule', 'Edge case considered'],
  'Find the bug': ['Bug isolated', 'Failure mechanism explained', 'Minimal correction', 'Regression case identified'],
  'Explain concept': ['Definition accurate', 'Related concepts distinguished', 'Example correct', 'No misleading shorthand'],
  'Explain mechanism': ['Steps in correct order', 'Runtime terms used correctly', 'Boundary behavior covered', 'Host versus language distinguished'],
  'Write implementation': ['Contract satisfied', 'Invariant explained', 'Boundary cases handled', 'Trade-offs identified'],
  'Compare concepts': ['Both concepts defined', 'Actual distinction stated', 'Example demonstrates difference', 'Use case justified'],
  'Real-world scenario': ['Root cause identified', 'Solution fits constraints', 'Failure modes considered', 'Operational trade-off stated'],
};

function draftKey(topic: string, index: number, kind: 'answer' | 'code' | 'prediction') {
  return `interview-draft:${topic}:${index}:${kind}`;
}

export function InterviewBank({ initialTopic = 0 }: { initialTopic?: number }) {
  const safeInitialTopic = Math.min(Math.max(initialTopic, 0), topicBank.length - 1);
  const [topic, setTopic] = useState(safeInitialTopic);
  const [index, setIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const { state, updateJsLearning } = useProgress();
  const bank = topicBank[topic];
  const question = bank.questions[index];
  const reviewId = `interview-review:${topic}:${index}`;
  const ratings = state.jsLearning?.skills?.[reviewId] ?? [];
  const answer = state.jsLearning?.drafts[draftKey(bank.topic, index, 'answer')] ?? '';
  const code = state.jsLearning?.drafts[draftKey(bank.topic, index, 'code')] ?? '';
  const prediction = state.jsLearning?.drafts[draftKey(bank.topic, index, 'prediction')] ?? '';
  const isPrediction = question.type === 'Predict output';
  const isImplementation = question.type === 'Write implementation';
  const cautions = terminologyReview(answer);
  const rubric = rubricByType[question.type] ?? rubricByType['Explain concept'];
  const predictionCorrect = isPrediction && 'expected' in question && typeof question.expected === 'string' && matchesPrediction(prediction, question.expected);

  function saveDraft(kind: 'answer' | 'code' | 'prediction', value: string) {
    updateJsLearning((current) => ({
      ...current,
      drafts: { ...current.drafts, [draftKey(bank.topic, index, kind)]: value.slice(0, 20000) },
    }));
    setSubmitted(false);
  }

  function move(next: number) {
    setIndex(next);
    setSubmitted(false);
  }

  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Interview question bank</h2>
    <p className="text-sm text-ink-soft">Practice by explaining the mechanism, not by memorizing model answers. Drafts are saved to your learning progress. The platform does not claim to grade free-text or implementation answers automatically.</p>
    <label className="block font-bold">Roadmap topic
      <select className={`${field} mt-1`} value={topic} onChange={(e) => { setTopic(Number(e.target.value)); setIndex(0); setSubmitted(false); }}>
        {topicBank.map((t, i) => <option key={t.topic} value={i}>{i + 1}. {t.topic}</option>)}
      </select>
    </label>
    <article className="brutal-border space-y-4 bg-card p-5 shadow-brutal">
      <p className="font-mono text-xs uppercase">{question.type} · {question.level} · {index + 1} / {bank.questions.length}</p>
      <h3 className="text-xl font-bold">{question.type}</h3>
      {['Predict output', 'Find the bug'].includes(question.type)
        ? <pre className="overflow-auto border-2 border-ink bg-paper p-3 text-sm">{question.prompt}</pre>
        : <p>{question.prompt}</p>}
      {isPrediction && <label className="block font-bold">Predicted output
        <input className={`${field} mt-1`} value={prediction} onChange={(e) => saveDraft('prediction', e.target.value)} />
      </label>}
      {isImplementation && <label className="block font-bold">Your JavaScript implementation
        <textarea spellCheck={false} className={`${field} mt-1 min-h-48 font-mono text-sm`} placeholder="Write the implementation, including the function signature and edge-case handling." value={code} onChange={(e) => saveDraft('code', e.target.value)} />
        <span className="mt-1 block text-xs text-ink-soft">This is a saved code response, not an executed or automatically tested solution. Run it in the coding lab and record test evidence before treating it as solved.</span>
      </label>}
      <label className="block font-bold">{isImplementation ? 'Explain your implementation and invariant' : 'Your explanation'}
        <textarea className={`${field} mt-1`} placeholder="Explain the rule, execution steps, and why the answer follows." value={answer} onChange={(e) => saveDraft('answer', e.target.value)} />
      </label>
      <button className={button} disabled={!answer.trim() || (isPrediction && !prediction.trim()) || (isImplementation && !code.trim())} onClick={() => {
        setSubmitted(true);
        if (isPrediction && !predictionCorrect) {
          updateJsLearning((current) => ({ ...current, missed: [...new Set([...current.missed, `${bank.topic} · ${question.prompt}`])].slice(-100) }));
        }
      }}>Review against model</button>
      {submitted && <div className="space-y-3 border-l-[3px] border-ink pl-3" role="status">
        {isPrediction && <p className="font-bold">{predictionCorrect ? 'Output matches the expected result.' : `Expected output: ${'expected' in question ? question.expected : ''}`}</p>}
        <p><strong>Model answer and reasoning</strong> · {question.model}</p>
        {cautions.map((c) => <p key={c} className="text-sm"><strong>Terminology check</strong> · {c}</p>)}
        {isImplementation && <p className="text-sm">Compare the implementation with the stated contract. Then execute it against normal, boundary and invalid inputs in the coding lab. A saved response is not proof of correctness.</p>}
        <p className="text-sm font-bold">Self-review rubric</p>
        <p className="text-xs text-ink-soft">Tick only criteria you can support with evidence. This is a personal review, not an automated score.</p>
        {rubric.map((criterion) => <label key={criterion} className="flex gap-2"><input type="checkbox" checked={ratings.includes(criterion)} onChange={() => updateJsLearning((current) => toggleLearningItem(current, 'skills', reviewId, criterion))} />{criterion}</label>)}
        <button className={button} onClick={() => updateJsLearning((current) => ({
          ...current, missed: [...new Set([...current.missed, `${bank.topic} · ${question.prompt}`])].slice(-100),
        }))}>Add to revision list</button>
      </div>}
      <div className="flex flex-wrap gap-2">
        <button className={button} disabled={index === 0} onClick={() => move(index - 1)}>Previous</button>
        <button className={button} disabled={!submitted || index === bank.questions.length - 1} onClick={() => move(index + 1)}>Next question</button>
        <button className={button} disabled={!submitted || index !== bank.questions.length - 1} onClick={() => { setIndex(0); setSubmitted(false); }}>Restart topic</button>
      </div>
    </article>
  </section>;
}
