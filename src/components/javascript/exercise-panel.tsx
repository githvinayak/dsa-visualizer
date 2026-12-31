'use client';

import { useState } from 'react';
import { exercises } from '@/data/javascript/exercises';
import { useProgress } from '@/lib/progress/progress-context';
import { toggleLearningItem } from '@/lib/javascript/learning-state';

export const panelButton = 'btn min-h-[38px] px-3 py-1 text-sm';
export const panelField = 'w-full border-[3px] border-ink bg-paper px-3 py-2 font-mono text-sm text-ink';

export function ExercisePanel({ id, initialCode, draftKey, onAttempt, requireReview = false }: {
  id: string; initialCode?: string; draftKey?: string; onAttempt?: () => void; requireReview?: boolean;
}) {
  const exercise = exercises.find((item) => item.id === id)!;
  const { state, updateJsLearning } = useProgress();
  const [hint, setHint] = useState(false);
  const [solution, setSolution] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const reviewKey = `exercise-review:${id}`;
  const attemptKey = `exercise-attempt:${id}`;
  const checked = state.jsLearning?.skills?.[reviewKey] ?? [];
  const attempted = state.jsLearning?.drafts[attemptKey] === 'true';
  function markAttempted(value: boolean) {
    updateJsLearning((current) => ({ ...current, drafts: { ...current.drafts, [attemptKey]: String(value) } }));
  }
  const starter = initialCode ?? exercise.starter ?? `${exercise.signature} {\n  // Write your implementation here.\n}\n`;
  const key = draftKey ?? id;
  const code = state.jsLearning?.drafts[key] ?? starter;

  async function run() {
    if (code === starter) { setResult('Write an implementation before running checks.'); return; }
    markAttempted(true);
    onAttempt?.();
    setBusy(true);
    try {
      const response = await fetch('/api/js-learning/check', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, code }),
      });
      const data = await response.json() as { error?: string; results?: { name: string; status: string; error?: string }[] };
      setResult(data.error ?? data.results?.map((r) => `${r.name}: ${r.status}${r.error ? ` · ${r.error}` : ''}`).join('\n') ?? 'No results returned.');
    } catch { setResult('Could not reach the test service. Try again.'); }
    finally { setBusy(false); }
  }

  async function reveal() {
    if (solution) { setSolution(''); return; }
    try {
      const response = await fetch('/api/js-learning/solution', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }),
      });
      const data = await response.json() as { solution?: string; error?: string };
      setSolution(data.solution ?? data.error ?? 'Solution unavailable.');
    } catch { setResult('Could not load the reference. Try again.'); }
  }

  return <section className="space-y-3 border-[3px] border-ink bg-card p-4">
    <h3 className="text-xl font-bold">{exercise.title}</h3>
    <p>{exercise.task}</p>
    <ul className="space-y-1 text-sm">{exercise.checks.map((check, i) => <li key={check}>
      {exercise.manual ? <label className="flex items-start gap-2"><input type="checkbox" checked={checked.includes(check)} onChange={() => updateJsLearning((current) => toggleLearningItem(current, 'skills', reviewKey, check))} />{check}</label> : <span>• {check}</span>}
    </li>)}</ul>
    <label className="block font-mono text-xs font-bold">Your implementation
      <textarea spellCheck={false} className={`${panelField} mt-1 min-h-[180px] leading-relaxed`} value={code} onChange={(e) => {
        const next = e.target.value.slice(0, 18000);
        updateJsLearning((current) => ({ ...current, drafts: { ...current.drafts, [key]: next } }));
        markAttempted(false);
      }} />
    </label>
    <div className="flex flex-wrap gap-2">
      {!exercise.manual && <button className={panelButton} disabled={busy} onClick={() => void run()}>{busy ? 'Running…' : 'Run checks'}</button>}
      <button className={panelButton} onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Hint'}</button>
      <button className={panelButton} disabled={!attempted && !solution} onClick={() => void reveal()}>{solution ? 'Hide reference' : 'Request reference'}</button>
    </div>
    {exercise.manual && <div className="space-y-2">
      <p className="text-sm text-ink-soft">{id === 'modules' ? 'Copy the sections into the named .mjs files, then run node main.mjs and check each scenario.' : id.startsWith('module-') ? 'Create the named .cjs files and run node main.cjs. Observe actual Node.js module caching and cycle behavior; do not simulate the loader.' : id.startsWith('event-') ? 'Run this in a browser with a real DOM. Check nested targets, dynamic items, capture/bubble order and cleanup.' : 'Run this utility in your browser or Node.js and check each scenario manually.'}</p>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={attempted} disabled={code === starter} onChange={(e) => markAttempted(e.target.checked)} />I attempted the implementation and manual checks</label>
    </div>}
    {!attempted && <p className="text-xs text-ink-soft">Attempt the exercise before requesting the reference.</p>}
    {hint && <p className="border-l-[3px] border-ink pl-3 text-sm">{exercise.hint}</p>}
    {result && <pre role="status" className="whitespace-pre-wrap border-[3px] border-ink bg-paper p-3 text-sm">{result}</pre>}
    {requireReview && <label className="block font-bold">Implementation review
      <span className="block text-sm font-normal">Record edge cases and tests, time and space complexity where relevant, and one trade-off.</span>
      <textarea className={panelField} value={state.jsLearning?.drafts['review:' + key] ?? ''} onChange={(e) => {
        const review = e.target.value.slice(0, 3000);
        updateJsLearning((current) => ({ ...current, drafts: { ...current.drafts, ['review:' + key]: review } }));
      }} />
    </label>}
    {solution && <pre className="overflow-auto border-[3px] border-ink bg-paper p-3 text-sm">{solution}</pre>}
  </section>;
}
