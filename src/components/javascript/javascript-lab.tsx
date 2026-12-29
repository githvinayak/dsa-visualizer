'use client';

import { useEffect, useState } from 'react';
import { jsTopics } from '@/data/javascript/topics';
import { jsLessons, lessonApplications } from '@/data/javascript/lessons';
import { drillIds, exercises, labIds } from '@/data/javascript/exercises';
import { interviewQuestions } from '@/data/javascript/interview';
import { useProgress } from '@/lib/progress/progress-context';
import { ExercisePanel, panelButton as button, panelField as field } from './exercise-panel';
import { JsPlaygrounds } from './playground';

const tabs = ['Overview', 'Roadmap', 'Current module', 'Playgrounds', 'Coding lab', '90-minute drill', 'Interview', 'Revision'] as const;
type Tab = typeof tabs[number];
type Status = 'not-started' | 'in-progress' | 'completed';
const statusLabels: Record<Status, string> = { 'not-started': 'Not started', 'in-progress': 'In progress', completed: 'Completed' };

export function JavaScriptLab() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [topic, setTopic] = useState(0);
  const { state, updateJsLearning, syncStatus } = useProgress();
  const learning = state.jsLearning ?? { statuses: {}, drafts: {}, revision: '', missed: [] };
  const status = (i: number): Status => learning.statuses[String(i)] ?? 'not-started';
  const completed = jsTopics.filter((_, i) => status(i) === 'completed').length;
  const active = jsTopics.filter((_, i) => status(i) === 'in-progress').length;
  const next = jsTopics.findIndex((_, i) => status(i) !== 'completed');
  const changeStatus = (i: number, value: Status) => updateJsLearning((current) => {
    const statuses = { ...current.statuses };
    if (value === 'not-started') delete statuses[String(i)];
    else statuses[String(i)] = value;
    return { ...current, statuses };
  });
  function openTopic(i: number) { setTopic(i); setTab('Roadmap'); }
  function exportProgress() {
    const payload = {
      topics: jsTopics.map((t, i) => ({ title: t.title, status: status(i) })),
      revision: learning.revision, missed: learning.missed,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'javascript-learning-progress.json'; a.click();
    URL.revokeObjectURL(url);
  }
  return <div className="space-y-6">
    <header className="border-b-[3px] border-ink pb-4">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink-soft">Learning workspace</p>
      <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">JavaScript Lab</h1>
      <p className="mt-2 text-ink-soft">Understand runtime behavior, practice implementations and prepare for interviews.</p>
    </header>
    <nav aria-label="JavaScript sections" className="flex flex-wrap gap-2">{tabs.map((t) =>
      <button key={t} aria-current={tab === t ? 'page' : undefined} className={`${button} ${tab === t ? 'bg-yellow' : ''}`} onClick={() => setTab(t)}>{t}</button>
    )}</nav>
    {tab === 'Overview' && <section className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['Total topics', jsTopics.length], ['Completed', completed], ['In progress', active], ['Remaining', jsTopics.length - completed - active]].map(([label, count]) =>
          <div key={label} className="brutal-border bg-card p-4 shadow-brutal"><p className="font-mono text-xs uppercase">{label}</p><strong className="text-4xl">{count}</strong></div>
        )}
      </div>
      <div className="brutal-border bg-card p-4">
        <div className="flex justify-between font-bold"><span>Manual topic progress</span><span>{Math.round(completed / jsTopics.length * 100)}%</span></div>
        <div className="mt-2 h-4 border-2 border-ink bg-paper"><div className="h-full bg-mint" style={{ width: `${completed / jsTopics.length * 100}%` }} /></div>
        <p className="mt-2 text-sm text-ink-soft">Only your manual status selections affect this percentage.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="brutal-border bg-yellow p-4 text-[#171717] shadow-brutal"><h2 className="text-2xl font-bold">Current module</h2>
          <p className="my-2">Destructuring → Spread/Rest → Copying → Map/Set → Modules</p>
          <button className={button} onClick={() => setTab('Current module')}>Open lessons</button>
        </article>
        <article className="brutal-border bg-card p-4 shadow-brutal"><h2 className="text-2xl font-bold">Next roadmap topic</h2>
          <p className="my-2">{next < 0 ? 'All topics marked completed' : jsTopics[next].title}</p>
          {next >= 0 && <button className={button} onClick={() => openTopic(next)}>Open topic</button>}
        </article>
      </div>
      <p className="font-mono text-xs text-ink-soft">Account sync · {syncStatus}</p>
      <button className={button} onClick={exportProgress}>Export progress</button>
    </section>}
    {tab === 'Roadmap' && <section className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-1">{jsTopics.map((t, i) => <button key={t.title} onClick={() => setTopic(i)}
        className={`flex w-full items-center justify-between gap-2 border-2 border-ink px-3 py-2 text-left ${topic === i ? 'bg-yellow text-[#171717]' : 'bg-card'}`}>
        <span className="font-bold">{i + 1}. {t.title}</span><span className="font-mono text-[10px]">{statusLabels[status(i)]}</span>
      </button>)}</div>
      <article className="brutal-border space-y-4 self-start bg-card p-5 shadow-brutal">
        <p className="font-mono text-xs uppercase">Topic {topic + 1} / 28</p>
        <h2 className="text-3xl font-bold">{jsTopics[topic].title}</h2>
        <p>{jsTopics[topic].explanation}</p>
        <div className="border-[3px] border-ink bg-paper p-3 font-mono text-sm">{jsTopics[topic].flow}</div>
        <pre className="overflow-auto bg-paper p-3 text-sm">{jsTopics[topic].example}</pre>
        <h3 className="text-xl font-bold">Interview vocabulary</h3><p>{jsTopics[topic].term}</p>
        <h3 className="text-xl font-bold">Recall and interview</h3>
        <p>{jsTopics[topic].question}</p><Recall key={topic} model={jsTopics[topic].explanation} />
        <h3 className="text-xl font-bold">Hands-on exercise</h3>
        <p>Modify the example, predict the result, then run it locally. Explain the mechanism and record one edge case in Revision.</p>
        <label className="block font-bold">Manual status
          <select className={`${field} mt-1`} value={status(topic)} onChange={(e) => changeStatus(topic, e.target.value as Status)}>
            {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </article>
    </section>}
    {tab === 'Current module' && <CurrentModule />}
    {tab === 'Playgrounds' && <JsPlaygrounds />}
    {tab === 'Coding lab' && <ExerciseCollection ids={labIds} />}
    {tab === '90-minute drill' && <Drill />}
    {tab === 'Interview' && <Interview />}
    {tab === 'Revision' && <Revision exportProgress={exportProgress} />}
  </div>;
}

function Recall({ model }: { model: string }) {
  const [answer, setAnswer] = useState('');
  const [show, setShow] = useState(false);
  return <div className="space-y-2">
    <textarea className={field} placeholder="Explain in your own words" value={answer} onChange={(e) => setAnswer(e.target.value)} />
    <button className={button} onClick={() => setShow(!show)}>{show ? 'Hide model' : 'Compare with model'}</button>
    {show && <p className="border-l-[3px] border-ink pl-3">{model} Compare your explanation for accuracy and terminology.</p>}
  </div>;
}

function CurrentModule() {
  const [lesson, setLesson] = useState(0);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [recall, setRecall] = useState(false);
  const [debugHint, setDebugHint] = useState(false);
  const { updateJsLearning } = useProgress();
  const item = jsLessons[lesson], prediction = item.predictions[step];
  function select(i: number) { setLesson(i); setStep(0); setAnswer(''); setChecked(false); setRecall(false); setDebugHint(false); }
  const exerciseId = ['label', 'city', 'role', 'merge', 'sum', 'clone', 'name', 'clone', 'counts', 'unique', 'store', 'modules'][lesson];
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Current study module</h2>
    <label className="block font-bold">Concept
      <select className={`${field} mt-1`} value={lesson} onChange={(e) => select(Number(e.target.value))}>
        {jsLessons.map((l, i) => <option key={l.title} value={i}>{i + 1}. {l.title}</option>)}
      </select>
    </label>
    <article className="brutal-border space-y-4 bg-card p-5 shadow-brutal">
      <h3 className="text-3xl font-bold">{item.title}</h3>
      <div className="border-[3px] border-ink bg-paper p-3 font-mono text-sm">{item.flow}</div>
      <p>{item.model}</p><p className="text-sm"><strong>Interview vocabulary</strong> · {item.vocabulary}</p>
      <h4 className="text-xl font-bold">Predict output · {step + 1} / 3</h4>
      <pre className="overflow-auto border-2 border-ink bg-paper p-3 text-sm">{prediction.code}</pre>
      <input className={field} placeholder="Your predicted output" value={answer} onChange={(e) => { setAnswer(e.target.value); setChecked(false); }} />
      <button className={button} disabled={!answer.trim()} onClick={() => {
        setChecked(true);
        if (answer.trim() !== prediction.answer) updateJsLearning((current) => ({
          ...current, missed: [...new Set([...current.missed, `${item.title} · ${prediction.code}`])].slice(-100),
        }));
      }}>Check prediction</button>
      {checked && <p role="status" className="border-l-[3px] border-ink pl-3">
        <strong>{answer.trim() === prediction.answer ? 'Correct.' : `Expected ${prediction.answer}.`}</strong> {prediction.explanation}
      </p>}
      {checked && step < 2 && <button className={button} onClick={() => { setStep(step + 1); setAnswer(''); setChecked(false); }}>Next prediction</button>}
      {checked && step === 2 && <>
        <h4 className="text-xl font-bold">Apply and debug</h4>
        <p>{lessonApplications[lesson][0]}</p>
        <pre className="overflow-auto border-2 border-ink bg-paper p-3 text-sm">{lessonApplications[lesson][1]}</pre>
        <p className="text-sm">Explain the behavior and propose a correction.</p>
        <button className={button} onClick={() => setDebugHint(!debugHint)}>{debugHint ? 'Hide correction' : 'Reveal correction'}</button>
        {debugHint && <p>{lessonApplications[lesson][2]}</p>}
        <h4 className="text-xl font-bold">Implement and recall</h4><p>{item.exercise}</p>
        <ExercisePanel key={exerciseId} id={exerciseId} />
        <p className="font-bold">{item.recall}</p><Recall key={lesson} model={item.model} />
        <button className={button} onClick={() => setRecall(!recall)}>{recall ? 'Hide interview prompt' : 'Interview practice'}</button>
        {recall && <p>Explain {item.title.toLowerCase()} in 30–60 seconds using the term above. Give a practical example and one limitation.</p>}
        {lesson < jsLessons.length - 1 && <button className={button} onClick={() => select(lesson + 1)}>Next concept</button>}
      </>}
    </article>
  </section>;
}

function ExerciseCollection({ ids }: { ids: string[] }) {
  const [selected, setSelected] = useState(ids[0]);
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Implementation lab</h2>
    <div className="flex flex-wrap gap-2">{ids.map((id) => <button key={id} className={`${button} ${id === selected ? 'bg-yellow' : ''}`} onClick={() => setSelected(id)}>{exercises.find((e) => e.id === id)?.title}</button>)}</div>
    <ExercisePanel key={selected} id={selected} />
  </section>;
}

function Drill() {
  const [remaining, setRemaining] = useState(90 * 60);
  const [deadline, setDeadline] = useState<number | null>(null);
  useEffect(() => {
    if (deadline === null) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) setDeadline(null);
    }, 250);
    return () => window.clearInterval(timer);
  }, [deadline]);
  const elapsed = 5400 - remaining;
  const phase = elapsed < 600 ? 'Understand and plan' : elapsed < 3000 ? 'Implement' : elapsed < 4800 ? 'Test and debug' : 'Review and document';
  return <section className="space-y-5">
    <div className="brutal-border bg-card p-4">
      <h2 className="text-2xl font-bold">90-minute drill</h2>
      <p className="font-mono text-4xl font-bold">{String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}</p>
      <p className="my-2">Current phase · {phase}</p>
      <div className="flex flex-wrap gap-2">
        <button className={button} onClick={() => {
          if (deadline !== null) { setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))); setDeadline(null); }
          else setDeadline(Date.now() + (remaining || 5400) * 1000);
        }}>{deadline === null ? 'Start / resume' : 'Pause'}</button>
        <button className={button} onClick={() => { setDeadline(null); setRemaining(5400); }}>Reset timer</button>
      </div>
      <p className="mt-3 text-sm text-ink-soft">10 min planning · 40 min implementation · 30 min testing · 10 min review</p>
    </div>
    <ExerciseCollection ids={drillIds} />
    <p className="text-sm text-ink-soft">Retrying a non-idempotent operation can duplicate side effects. Use an idempotency strategy when appropriate. JSON.stringify can lose key distinctions and fails on cycles.</p>
  </section>;
}

function Interview() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const { updateJsLearning } = useProgress();
  const question = interviewQuestions[index];
  const isChoice = 'options' in question;
  const isCode = 'exercise' in question;
  const terms = 'terms' in question ? question.terms : [];
  const matched = terms.filter((term) => answer.toLowerCase().includes(term));
  const correct = isChoice ? answer === question.answer : matched.length === terms.length;
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Interview practice</h2>
    <div className="brutal-border space-y-4 bg-card p-5 shadow-brutal">
      <p className="font-mono text-xs uppercase">{index + 1} / {interviewQuestions.length} · {question.type}</p>
      <h3 className="text-xl font-bold">{question.prompt}</h3>
      {isCode ? <ExercisePanel id={question.exercise} /> : <>
        {isChoice ? <div className="flex flex-col gap-2">{question.options.map((option) => <button key={option}
          className={`${button} justify-start ${answer === option ? 'bg-yellow' : ''}`}
          onClick={() => { setAnswer(option); setChecked(false); }}>{option}</button>)}</div>
          : <textarea className={field} placeholder="Explain the mechanism and terminology" value={answer} onChange={(e) => { setAnswer(e.target.value); setChecked(false); }} />}
        <button className={button} disabled={!answer.trim()} onClick={() => {
          setChecked(true);
          if (!correct) updateJsLearning((current) => ({ ...current, missed: [...new Set([...current.missed, question.prompt])].slice(-100) }));
        }}>Evaluate answer</button>
        {checked && <div role="status" className="border-l-[3px] border-ink pl-3">
          <strong>{isChoice ? (correct ? 'Correct.' : `Expected: ${question.answer}.`) : `Terminology check · ${matched.length}/${terms.length} terms`}</strong>
          <p>{question.explanation}</p>
          {!isChoice && <p className="text-sm">Review the mechanism and clarity yourself. Missing terms · {terms.filter((term) => !matched.includes(term)).join(', ') || 'none'}. A keyword match alone does not establish correctness.</p>}
        </div>}
      </>}
      <div className="flex gap-2">
        <button className={button} disabled={index === 0} onClick={() => { setIndex(index - 1); setAnswer(''); setChecked(false); }}>Previous</button>
        <button className={button} disabled={index === interviewQuestions.length - 1} onClick={() => { setIndex(index + 1); setAnswer(''); setChecked(false); }}>Next question</button>
      </div>
    </div>
  </section>;
}

function Revision({ exportProgress }: { exportProgress: () => void }) {
  const { state, updateJsLearning } = useProgress();
  const [stuck, setStuck] = useState('');
  const [different, setDifferent] = useState('');
  const [fact, setFact] = useState('');
  const [confirm, setConfirm] = useState(false);
  const learning = state.jsLearning ?? { statuses: {}, drafts: {}, revision: '', missed: [] };
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Revision and numbers sheet</h2>
    <div className="brutal-border space-y-3 bg-card p-4">
      <h3 className="text-xl font-bold">Session review</h3>
      <input className={field} placeholder="Where did you get stuck?" value={stuck} onChange={(e) => setStuck(e.target.value)} />
      <input className={field} placeholder="What would you do differently?" value={different} onChange={(e) => setDifferent(e.target.value)} />
      <input className={field} placeholder="One useful number, benchmark or technical fact" value={fact} onChange={(e) => setFact(e.target.value)} />
      <button className={button} disabled={!stuck && !different && !fact} onClick={() => {
        const entry = `\n${new Date().toLocaleDateString()}\nStuck: ${stuck}\nNext time: ${different}\nFact: ${fact}\n`;
        updateJsLearning((current) => ({ ...current, revision: (current.revision + entry).slice(-20000) }));
        setStuck(''); setDifferent(''); setFact('');
      }}>Add session review</button>
      <label className="block font-bold">Editable revision notes
        <textarea className={`${field} mt-2 min-h-[200px]`} placeholder="Definitions, pitfalls, tricky outputs, implementation patterns and terminology" value={learning.revision}
          onChange={(e) => { const revision = e.target.value.slice(0, 20000); updateJsLearning((current) => ({ ...current, revision })); }} />
      </label>
    </div>
    <div className="brutal-border space-y-2 bg-card p-4">
      <h3 className="text-xl font-bold">Common pitfalls</h3>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        <li>Destructuring defaults apply to undefined, including missing properties.</li>
        <li>Object spread copies own enumerable properties and shares nested references.</li>
        <li>Map compares object keys by identity. WeakMap has no enumeration API.</li>
        <li>Promise settlement includes fulfillment and rejection. Microtasks run at checkpoints.</li>
        <li>Module caching depends on the host and resolved module identity.</li>
      </ul>
      <h3 className="text-xl font-bold">Missed questions</h3>
      {learning.missed.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{learning.missed.map((q) => <li key={q}>{q}</li>)}</ul> : <p className="text-sm">Missed predictions and interview questions will appear here.</p>}
    </div>
    <div className="flex flex-wrap gap-2">
      <button className={button} onClick={exportProgress}>Export progress and notes</button>
      <button className={button} onClick={() => setConfirm(!confirm)}>Reset JavaScript lab</button>
    </div>
    {confirm && <div className="border-[3px] border-ink bg-card p-4">
      <p>Clear JavaScript topic statuses, drafts and revision notes?</p>
      <button className={button} onClick={() => { updateJsLearning(() => ({ statuses: {}, drafts: {}, revision: '', missed: [] })); setConfirm(false); }}>Confirm reset</button>{' '}
      <button className={button} onClick={() => setConfirm(false)}>Cancel</button>
    </div>}
  </section>;
}
