'use client';

import { useState } from 'react';
import { deepUnits } from '@/data/javascript/deep';
import { assessmentKind, type DeepUnit } from '@/data/javascript/deep/types';
import { assignmentDetails } from '@/data/javascript/deep/assignment-details';
import { useProgress } from '@/lib/progress/progress-context';
import { matchesPrediction } from '@/lib/javascript/timing';
import { toggleLearningItem } from '@/lib/javascript/learning-state';
import { terminologyReview } from '@/lib/javascript/terminology';
import { ExercisePanel, panelButton as button, panelField as field } from './exercise-panel';
import { DailyRoutine, LearningControls } from './learning-controls';
import { contextNotes } from '@/data/javascript/deep/context-notes';
import { TopicPdfButton } from './topic-pdf-button';
import { DiagramWalkthrough } from './diagram-walkthrough';
import { EventFlowLab } from './event-flow-lab';

const sections = ['Learn', 'Predict', 'Debug', 'Implement', 'Assess'] as const;

export function DeepModule({ initialUnit = 0 }: { initialUnit?: number }) {
  const [unit, setUnit] = useState(initialUnit);
  const item = deepUnits[unit];
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Current module</h2>
    <DailyRoutine />
    <label className="block font-bold">Subject
      <select className={`${field} mt-1`} value={unit} onChange={(e) => setUnit(Number(e.target.value))}>
        {deepUnits.map((u, i) => <option key={u.id} value={i}>{i + 1}. {u.title}</option>)}
      </select>
    </label>
    <UnitWorkspace key={item.id} unit={item} />
    <LearningControls id={`module:${item.id}`} />
  </section>;
}

export function UnitWorkspace({ unit: item, showDownload = true }: { unit: DeepUnit; showDownload?: boolean }) {
  const [section, setSection] = useState<typeof sections[number]>('Learn');
  return <section className="space-y-4">
    <nav aria-label="Subject activities" className="flex flex-wrap gap-2">{sections.map((s) =>
      <button key={s} className={`${button} ${section === s ? 'bg-yellow' : ''}`} onClick={() => setSection(s)}>{s}</button>
    )}</nav>
    <article className="brutal-border space-y-4 bg-card p-5 shadow-brutal">
      <p className="font-mono text-xs uppercase">{section}</p>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-3xl font-bold">{item.title}</h3>
        {showDownload && <TopicPdfButton unit={item} />}
      </div>
      <div key={`${item.id}-${section}`}>
        {section === 'Learn' && <Foundation unit={item} />}
        {section === 'Predict' && <PredictionPractice unit={item} />}
        {section === 'Debug' && <DebugPractice unit={item} />}
        {section === 'Implement' && <Assignments unit={item} />}
        {section === 'Assess' && <Assessment unit={item} />}
      </div>
    </article>
  </section>;
}

function Foundation({ unit }: { unit: DeepUnit }) {
  return <div className="space-y-4">
    <h4 className="text-xl font-bold">Concept foundation</h4>
    {unit.foundation.map((p) => <p key={p}>{p}</p>)}
    <h4 className="text-xl font-bold">Execution diagram</h4>
    <DiagramWalkthrough key={unit.id} diagram={unit.diagram} />
    {(unit.id === 'topic-14' || unit.id === 'topic-15') && <EventFlowLab />}
    {unit.id === 'execution-context' && <section className="space-y-2">
      <h4 className="text-xl font-bold">Execution environments in detail</h4>
      {contextNotes.map((note) => <details key={note.title} className="border-2 border-ink bg-paper p-3">
        <summary className="cursor-pointer font-bold">{note.title}</summary>
        <p className="mt-2">{note.text}</p>
        {note.code && <><pre className="mt-2 overflow-auto text-sm">{note.code}</pre>
          <p className="whitespace-pre-wrap font-mono text-sm">Output · {note.output}</p><p className="text-sm">{note.why}</p></>}
      </details>)}
    </section>}
    <h4 className="text-xl font-bold">Worked examples</h4>
    {unit.examples.map(([kind, code, output, explanation]) => <details key={kind} className="border-2 border-ink bg-paper p-3">
      <summary className="cursor-pointer font-bold">{kind} example</summary>
      <pre className="mt-3 overflow-auto text-sm">{code}</pre>
      <p className="mt-2 font-mono text-sm">Output · {output}</p><p className="mt-1 text-sm">{explanation}</p>
    </details>)}
    {unit.environmentExamples && <section className="space-y-2">
      <h4 className="text-xl font-bold">Environment examples</h4>
      {unit.environmentExamples.map(([title, environment, code, explanation]) => <details key={title} className="border-2 border-ink bg-paper p-3">
        <summary className="cursor-pointer font-bold">{title} · {environment}</summary>
        <pre className="mt-3 overflow-auto text-sm">{code}</pre>
        <p className="mt-2 text-sm">{explanation}</p>
      </details>)}
    </section>}
    <h4 className="text-xl font-bold">Interview vocabulary</h4>
    <dl className="space-y-2">{unit.terms.map(([term, definition]) => <div key={term}><dt className="font-bold">{term}</dt><dd className="text-sm">{definition}</dd></div>)}</dl>
    <p><strong>Distinction</strong> · {unit.distinction}</p>
    <p><strong>Terminology correction</strong> · {unit.misuse}</p>
    <details className="border-2 border-ink p-3"><summary className="cursor-pointer font-bold">30-second answer</summary><p className="mt-2">{unit.answer30}</p></details>
    <details className="border-2 border-ink p-3"><summary className="cursor-pointer font-bold">60-second answer</summary><p className="mt-2">{unit.answer60}</p></details>
    {unit.answerAdvanced && <details className="border-2 border-ink p-3"><summary className="cursor-pointer font-bold">Advanced follow-up</summary><p className="mt-2">{unit.answerAdvanced}</p></details>}
  </div>;
}

function recordReview(text: string, update: ReturnType<typeof useProgress>['updateJsLearning']) {
  update((current) => ({ ...current, missed: [...new Set([...current.missed, text])].slice(-100) }));
}

function PredictionPractice({ unit }: { unit: DeepUnit }) {
  const [index, setIndex] = useState(0);
  const { state, updateJsLearning } = useProgress();
  const answerKey = `prediction-answer:${unit.id}:${index}`;
  const reasoningKey = `prediction-reasoning:${unit.id}:${index}`;
  const [submitted, setSubmitted] = useState(false);
  const answer = state.jsLearning?.drafts[answerKey] ?? '';
  const reasoning = state.jsLearning?.drafts[reasoningKey] ?? '';
  const reviewId = `prediction:${unit.id}:${index}`;
  const ratings = state.jsLearning?.skills?.[reviewId] ?? [];
  const [code, expected, steps] = unit.predictions[index];
  const correct = matchesPrediction(answer, expected);
  const missing = (unit.reasoningTerms?.[index] ?? []).filter((term) => !reasoning.toLowerCase().includes(term.toLowerCase()));
  const count = unit.predictions.length;
  return <div className="space-y-3">
    <h4 className="text-xl font-bold">Output prediction · {index + 1} / {count}</h4>
    <p className="font-mono text-xs uppercase">{unit.predictionLevels?.[index] ?? (index < 2 ? 'Beginner' : index < 5 ? 'Intermediate' : 'Advanced')}</p>
    <pre className="overflow-auto border-[3px] border-ink bg-paper p-3 text-sm">{code}</pre>
    <label className="block font-bold">Predicted output
      <input className={`${field} mt-1`} value={answer} onChange={(e) => { const value = e.target.value; updateJsLearning((current) => ({ ...current, drafts: { ...current.drafts, [answerKey]: value } })); setSubmitted(false); }} />
    </label>
    {unit.requireReasoning && <label className="block font-bold">Explain your reasoning
      <textarea className={`${field} mt-1`} value={reasoning} onChange={(e) => { const value = e.target.value; updateJsLearning((current) => ({ ...current, drafts: { ...current.drafts, [reasoningKey]: value } })); setSubmitted(false); }} />
    </label>}
    <button className={button} disabled={!answer.trim() || (Boolean(unit.requireReasoning) && !reasoning.trim())} onClick={() => {
      setSubmitted(true);
      if (!correct || (unit.requireReasoning && (missing.length > 0 || terminologyReview(reasoning).length > 0))) {
        recordReview(`${unit.title} · prediction ${index + 1}: ${code}`, updateJsLearning);
      }
    }}>Submit prediction</button>
    {submitted && <div role="status" className="border-l-[3px] border-ink pl-3">
      <strong>{correct ? 'Output correct.' : `Expected: ${expected}`}</strong>
      <ol className="list-decimal pl-5">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {unit.requireReasoning && <div className="mt-2 space-y-1 text-sm">
        <p>Reasoning review · {missing.length ? `Check these concepts: ${missing.join(', ')}.` : 'Key terminology found. Compare your mechanism with the steps above.'}</p>
        {terminologyReview(reasoning).map((c) => <p key={c}>{c}</p>)}
        <p>A correct output alone does not establish a correct explanation.</p>
        {['Technical accuracy', 'Depth', 'Terminology', 'Clarity'].map((criterion) => <label key={criterion} className="flex gap-2">
          <input type="checkbox" checked={ratings.includes(criterion)} onChange={() => updateJsLearning((current) => toggleLearningItem(current, 'skills', reviewId, criterion))} />
          Reviewed · {criterion}
        </label>)}
      </div>}
    </div>}
    <button className={button} disabled={!submitted || index === count - 1} onClick={() => { setIndex(index + 1); setSubmitted(false); }}>Next prediction</button>
  </div>;
}

function DebugPractice({ unit }: { unit: DeepUnit }) {
  const { state, updateJsLearning } = useProgress();
  const [index, setIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [tested, setTested] = useState(false);
  const [code, symptom, mechanism, fix] = unit.bugs[index];
  const draftKey = 'debug-review:' + unit.id + ':' + index;
  const correction = state.jsLearning?.drafts[draftKey] ?? '';
  const notesKey = `debug-notes:${unit.id}:${index}`;
  const notes = (state.jsLearning?.drafts[notesKey] ?? '').split('\\n---\\n');
  while (notes.length < 3) notes.push('');
  return <div className="space-y-3">
    <h4 className="text-xl font-bold">Debugging · {index + 1} / {unit.bugs.length}</h4>
    <pre className="overflow-auto border-[3px] border-ink bg-paper p-3 text-sm">{code}</pre>
    {['Identify the bug', 'Explain the mechanism', 'Propose a correction'].map((label, i) => <label key={label} className="block font-bold">{label}
      <textarea className={`${field} mt-1`} value={notes[i]} onChange={(e) => { const next = notes.map((v, j) => i === j ? e.target.value : v); updateJsLearning((current) => ({ ...current, drafts: { ...current.drafts, [notesKey]: next.join('\\n---\\n') } })); setSubmitted(false); }} />
    </label>)}
    {unit.bugAssignments && <>
      <button className={button} disabled={notes.some((n) => !n.trim())} onClick={() => setEditing(true)}>Edit and test correction</button>
      {editing && <ExercisePanel key={index} id={unit.bugAssignments[index]} initialCode={code} draftKey={`bug:${unit.id}:${index}`} onAttempt={() => setTested(true)} />}
    </>}
    {!unit.bugAssignments && <div className="space-y-2">
      <label className="block font-bold">Corrected code
        <textarea spellCheck={false} className={field} value={correction} onChange={(e) => {
          const value = e.target.value.slice(0, 18000);
          updateJsLearning((current) => ({ ...current, drafts: { ...current.drafts, [draftKey]: value } }));
          setTested(false); setSubmitted(false);
        }} />
      </label>
      <p className="text-sm">Run the corrected snippet in the appropriate JavaScript environment and check the observed behavior, including an edge case.</p>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={tested}
        disabled={!correction.trim() || correction.trim() === code.trim()} onChange={(e) => setTested(e.target.checked)} />I tested my correction</label>
    </div>}
    <button className={button} disabled={notes.some((n) => !n.trim()) || !tested} onClick={() => setSubmitted(true)}>Compare diagnosis</button>
    {submitted && <div className="space-y-1 border-l-[3px] border-ink pl-3"><p><strong>Symptom</strong> · {symptom}</p><p><strong>Mechanism</strong> · {mechanism}</p><p><strong>Correction</strong> · {fix}</p></div>}
    {submitted && <button className={button} onClick={() => recordReview(`${unit.title} · Debug: ${code}`, updateJsLearning)}>Add to revision</button>}
    <button className={button} disabled={!submitted || index === unit.bugs.length - 1} onClick={() => { setIndex(index + 1); setSubmitted(false); setEditing(false); setTested(false); }}>Next bug</button>
  </div>;
}

function Assignments({ unit }: { unit: DeepUnit }) {
  const [index, setIndex] = useState(0);
  if (unit.assignments.length === 0) return <div className="space-y-2">
    <h4 className="text-xl font-bold">No implementation task for this topic</h4>
    <p>This topic is assessed through prediction, debugging and explanation. A hand-built simulator would not demonstrate the underlying JavaScript runtime mechanism.</p>
  </div>;
  const id = unit.assignments[index];
  const [level, input, output, constraints, edge] = assignmentDetails[id];
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">{unit.assignments.map((a, i) => <button key={a} className={`${button} ${i === index ? 'bg-yellow' : ''}`} onClick={() => setIndex(i)}>Task {i + 1} · {assignmentDetails[a][0]}</button>)}</div>
    <div className="space-y-1 text-sm">
      <p><strong>Input</strong> · {input}</p><p><strong>Expected output</strong> · {output}</p>
      <p><strong>Constraints</strong> · {constraints}</p><p><strong>Edge case</strong> · {edge}</p>
    </div>
    <ExercisePanel key={id} id={id} requireReview />
  </div>;
}

export function Assessment({ unit }: { unit: DeepUnit }) {
  const [index, setIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [prompt, model, terms, category] = unit.assessment[index];
  const { state, updateJsLearning } = useProgress();
  const answerKey = `assessment-answer:${unit.id}:${index}`;
  const answer = state.jsLearning?.drafts[answerKey] ?? '';
  const reviewId = `assessment:${unit.id}:${index}`;
  const ratings = state.jsLearning?.skills?.[reviewId] ?? [];
  const missing = terms.filter((term) => !answer.toLowerCase().includes(term.toLowerCase()));
  const cautions = terminologyReview(answer);
  const rubrics: Record<string, string[]> = {
    'Conceptual understanding': ['Explains the governing rule', 'Separates mechanism from analogy', 'Identifies a misconception'],
    'Technical terminology': ['Defines terms precisely', 'Distinguishes neighboring concepts', 'Uses terms consistently'],
    'Output prediction': ['Predicts exact output', 'Traces evaluation order', 'Explains each relevant step'],
    'Implementation': ['Meets the contract', 'States the invariant', 'Tests boundary cases'],
    'Debugging': ['Identifies the failure', 'Explains the root cause', 'Proposes a minimal fix'],
    'Interview communication': ['Starts with a direct definition', 'Explains the mechanism clearly', 'Gives a practical example or trade-off'],
  };
  const rubric = rubrics[category ?? 'Conceptual understanding'] ?? rubrics['Conceptual understanding'];
  return <div className="space-y-3">
    <h4 className="text-xl font-bold">{category ?? assessmentKind(index)} · {index + 1} / {unit.assessment.length}</h4>
    <p className="text-sm text-ink-soft">Write your answer before opening the model. The checklist is a self-review aid; it does not grade your answer or award mastery.</p>
    <p className="font-bold">{prompt}</p>
    <textarea className={field} placeholder="Explain the mechanism in your own words" value={answer} onChange={(e) => { const value = e.target.value; updateJsLearning((current) => ({ ...current, drafts: { ...current.drafts, [answerKey]: value } })); setSubmitted(false); }} />
    <button className={button} disabled={!answer.trim()} onClick={() => {
      setSubmitted(true);
      if (missing.length) recordReview(`${unit.title} · ${prompt}`, updateJsLearning);
    }}>Submit explanation</button>
    {submitted && <div className="space-y-3 border-l-[3px] border-ink pl-3">
      <p><strong>Model explanation</strong> · {model}</p>
      {cautions.map((c) => <p key={c} className="text-sm"><strong>Terminology check</strong> · {c}</p>)}
      <p className="text-sm">{terms.length ? `Terminology review · ${terms.length - missing.length}/${terms.length} cues found.` : 'Compare your mechanism with the model.'} {missing.length > 0 && `Review: ${missing.join(', ')}.`} This text check cannot establish correctness.</p>
      <p className="font-bold">Self-review against the model</p>
      {rubric.map((r) => <label key={r} className="flex gap-2"><input type="checkbox" checked={ratings.includes(r)} onChange={() => updateJsLearning((current) => toggleLearningItem(current, 'skills', reviewId, r))} />{r}</label>)}
      <p className="text-sm">Follow-up · Explain {terms[0] ?? 'the mechanism'} using a new example and describe what changes at runtime.</p>
      <button className={button} onClick={() => recordReview(`${unit.title} · ${prompt}`, updateJsLearning)}>Add this gap to revision</button>
    </div>}
    <button className={button} disabled={!submitted || index === unit.assessment.length - 1} onClick={() => { setIndex(index + 1); setSubmitted(false); }}>Next question</button>
  </div>;
}
