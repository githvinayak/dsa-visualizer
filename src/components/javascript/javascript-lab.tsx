'use client';

import { useEffect, useState } from 'react';
import { jsTopics } from '@/data/javascript/topics';
import { deepUnits } from '@/data/javascript/deep';
import { DeepModule, UnitWorkspace } from './deep-module';
import { curriculumUnits } from '@/data/javascript/curriculum';
import { DailyRoutine, LearningControls, TopicStatus } from './learning-controls';
import { emptyLearning } from '@/lib/javascript/learning-state';
import { drillIds, exercises, labIds } from '@/data/javascript/exercises';
import { InterviewBank } from './interview-bank';
import { useProgress } from '@/lib/progress/progress-context';
import { ExercisePanel, panelButton as button, panelField as field } from './exercise-panel';
import { JsPlaygrounds } from './playground';
import { TopicPdfButton } from './topic-pdf-button';
import { CrossTopicRevision } from './cross-topic-revision';

const tabs = ['Overview', 'Roadmap', 'Current module', 'Playgrounds', 'Coding lab', '90-minute drill', 'Interview', 'Revision'] as const;
type Tab = typeof tabs[number];
type Status = 'not-started' | 'in-progress' | 'completed';
const statusLabels: Record<Status, string> = { 'not-started': 'Not started', 'in-progress': 'In progress', completed: 'Completed' };

export function JavaScriptLab() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [topic, setTopic] = useState(0);
  const [priorityFilter, setPriorityFilter] = useState<'all' | 1 | 2 | 3>(1);
  const [deepUnit, setDeepUnit] = useState(0);
  const { state, syncStatus } = useProgress();
  const learning = state.jsLearning ?? { statuses: {}, drafts: {}, revision: '', missed: [] };
  const status = (i: number): Status => learning.statuses[String(i)] ?? 'not-started';
  const completed = jsTopics.filter((_, i) => status(i) === 'completed').length;
  const active = jsTopics.filter((_, i) => status(i) === 'in-progress').length;
  const next = jsTopics.findIndex((_, i) => status(i) !== 'completed');
  const competencyLabels = ['Conceptual understanding', 'Technical terminology', 'Output prediction', 'Implementation', 'Debugging', 'Interview communication'];
  const skillReviews = state.jsLearning?.skills ?? {};
  const competencyEvidence = competencyLabels.map((label) => ({
    label,
    count: Object.values(skillReviews).filter((items) => items.includes(label)).length,
  }));
  const savedDraftCount = Object.values(state.jsLearning?.drafts ?? {}).filter((draft) => draft.trim().length > 0).length;
  const revisionCount = state.jsLearning?.missed.length ?? 0;
  function openTopic(i: number) { setTopic(i); setTab('Roadmap'); }
  function revisit(id: string) {
    if (id.startsWith('topic:')) { openTopic(Number(id.slice(6))); return; }
    const index = deepUnits.findIndex((u) => id === `module:${u.id}`);
    if (index >= 0) { setDeepUnit(index); setTab('Current module'); }
  }
  function exportProgress() {
    const payload = {
      topics: jsTopics.map((t, i) => ({ title: t.title, status: status(i) })),
      revision: learning.revision, missed: learning.missed, drafts: state.jsLearning?.drafts ?? {}, skills: state.jsLearning?.skills ?? {}, weak: state.jsLearning?.weak ?? {}, routine: state.jsLearning?.routine ?? {},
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
      <section className="brutal-border space-y-3 bg-card p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold">Interview-readiness evidence</h2>
          <span className="text-xs text-ink-soft">Self-review counts · not mastery scores</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {competencyEvidence.map(({ label, count }) => <div key={label} className="border-2 border-ink p-3">
            <p className="text-sm">{label}</p><strong className="text-2xl">{count}</strong><span className="ml-1 text-xs text-ink-soft">topic reviews</span>
          </div>)}
        </div>
        <div className="flex flex-wrap gap-5 text-sm">
          <span>Saved drafts · <strong>{savedDraftCount}</strong></span>
          <span>Revision items · <strong>{revisionCount}</strong></span>
        </div>
        <p className="text-xs text-ink-soft">A checked item records your own review. It does not verify an answer. Use the coding lab and independent examples to establish evidence.</p>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="brutal-border bg-card p-4 shadow-brutal"><h2 className="text-2xl font-bold">Topic 1 · Execution Context</h2>
          <p className="my-2">Start with the execution-context mechanism, real JavaScript traces and interview-focused debugging.</p>
          <button className={button} onClick={() => openTopic(0)}>Open Topic 1</button>
        </article>
        <article className="brutal-border bg-yellow p-4 text-[#171717] shadow-brutal"><h2 className="text-2xl font-bold">Extended interview practice</h2>
          <p className="my-2">Copying and references → Collections → ES Modules and CommonJS</p>
          <button className={button} onClick={() => setTab('Current module')}>Open lessons</button>
        </article>
        <article className="brutal-border bg-card p-4 shadow-brutal"><h2 className="text-2xl font-bold">Next roadmap topic</h2>
          <p className="my-2">{next < 0 ? 'All topics marked completed' : jsTopics[next].title}</p>
          {next >= 0 && <button className={button} onClick={() => openTopic(next)}>Open topic</button>}
        </article>
      </div>
      <p className="font-mono text-xs text-ink-soft">Account sync · {syncStatus}</p>
      <DailyRoutine />
      <button className={button} onClick={exportProgress}>Export progress</button>
    </section>}
    {tab === 'Roadmap' && <section className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1" aria-label="Filter topics by interview priority">
          {([['all', 'All'], [1, 'Core'], [2, 'Supporting'], [3, 'Context']] as const).map(([value, label]) =>
            <button key={value} className={`${button} ${priorityFilter === value ? 'bg-yellow' : ''}`} onClick={() => setPriorityFilter(value)}>{label}</button>)}
        </div>
        <p className="font-mono text-[10px] text-ink-soft">{jsTopics.filter((t) => priorityFilter === 'all' || t.priority === priorityFilter).length} topics shown</p>
        <div className="space-y-1">{jsTopics.map((t, i) => ({ t, i })).filter(({ t }) => priorityFilter === 'all' || t.priority === priorityFilter).map(({ t, i }) => <button key={t.title} onClick={() => setTopic(i)}
        className={`flex w-full items-center justify-between gap-2 border-2 border-ink px-3 py-2 text-left ${topic === i ? 'bg-yellow text-[#171717]' : 'bg-card'}`}>
        <span className="min-w-0"><span className="block font-bold">{i + 1}. {t.title}</span><span className="font-mono text-[10px] text-ink-soft">Priority {t.priority} · {t.priority === 1 ? 'Core interview' : t.priority === 2 ? 'Supporting' : 'Engineering context'}</span></span><span className="shrink-0 font-mono text-[10px]">{statusLabels[status(i)]}</span>
      </button>)}</div>
      </div>
      <article className="brutal-border space-y-4 self-start bg-card p-5 shadow-brutal">
        <p className="font-mono text-xs uppercase">Topic {topic + 1} / 28 · Priority {jsTopics[topic].priority} · {jsTopics[topic].priority === 1 ? 'Core interview' : jsTopics[topic].priority === 2 ? 'Supporting' : 'Engineering context'}</p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="text-3xl font-bold">{jsTopics[topic].title}</h2><p className="mt-1 max-w-2xl text-sm text-ink-soft">{jsTopics[topic].interviewFocus}</p></div>
          <TopicPdfButton unit={curriculumUnits[topic]} />
        </div>
        <TopicConnections index={topic} open={setTopic} />
        <UnitWorkspace key={topic} unit={curriculumUnits[topic]} showDownload={false} />
        {[17, 23, 24].includes(topic) && <button className={button} onClick={() => {
          setDeepUnit(topic === 17 ? 0 : topic === 23 ? 2 : 1); setTab('Current module');
        }}>Open extended practice</button>}
        <TopicStatus index={topic} />
        <LearningControls id={`topic:${topic}`} />
      </article>
    </section>}
    {tab === 'Current module' && <DeepModule initialUnit={deepUnit} />}
    {tab === 'Playgrounds' && <JsPlaygrounds />}
    {tab === 'Coding lab' && <ExerciseCollection ids={labIds} />}
    {tab === '90-minute drill' && <Drill />}
    {tab === 'Interview' && <InterviewBank initialTopic={topic} />}
    {tab === 'Revision' && <><CrossTopicRevision open={openTopic} /><Revision exportProgress={exportProgress} revisit={revisit} /></>}
  </div>;
}

function TopicConnections({ index, open }: { index: number; open: (index: number) => void }) {
  const unit = curriculumUnits[index];
  return <aside className="space-y-2 border-l-[3px] border-ink pl-3">
    {([['Prerequisites', unit.dependencies ?? []], ['Related topics', unit.related ?? []]] as const).map(([label, links]) =>
      links.length > 0 && <div key={label} className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold uppercase">{label}</span>
        {links.map((i) => <button key={i} className={button} onClick={() => open(i)}>{jsTopics[i].title}</button>)}
      </div>)}
  </aside>;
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

function Revision({ exportProgress, revisit }: { exportProgress: () => void; revisit: (id: string) => void }) {
  const { state, updateJsLearning } = useProgress();
  const [stuck, setStuck] = useState('');
  const [different, setDifferent] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [unit, setUnit] = useState(0);
  const learning = state.jsLearning ?? { statuses: {}, drafts: {}, revision: '', missed: [] };
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Revision workspace</h2>
    <div className="brutal-border space-y-3 bg-card p-4">
      <h3 className="text-xl font-bold">Session review</h3>
      <input className={field} placeholder="Where did you get stuck?" value={stuck} onChange={(e) => setStuck(e.target.value)} />
      <input className={field} placeholder="What would you do differently?" value={different} onChange={(e) => setDifferent(e.target.value)} />
      <button className={button} disabled={!stuck && !different} onClick={() => {
        const entry = `\n${new Date().toLocaleDateString()}\nStuck: ${stuck}\nNext time: ${different}\n`;
        updateJsLearning((current) => ({ ...current, revision: (current.revision + entry).slice(-20000) }));
        setStuck(''); setDifferent('');
      }}>Add session review</button>
      <label className="block font-bold">Editable revision notes
        <textarea className={`${field} mt-2 min-h-[200px]`} placeholder="Definitions, pitfalls, tricky outputs, implementation patterns and terminology" value={learning.revision}
          onChange={(e) => { const revision = e.target.value.slice(0, 20000); updateJsLearning((current) => ({ ...current, revision })); }} />
      </label>
    </div>
    <div className="brutal-border space-y-2 bg-card p-4">
      <h3 className="text-xl font-bold">Definitions and interview vocabulary</h3>
      <select className={field} value={unit} onChange={(e) => setUnit(Number(e.target.value))}>
        {deepUnits.map((u, i) => <option key={u.id} value={i}>{u.title}</option>)}
      </select>
      <dl className="space-y-2">{deepUnits[unit].terms.map(([term, definition]) => <div key={term}><dt className="font-bold">{term}</dt><dd className="text-sm">{definition}</dd></div>)}</dl>
      <p><strong>Terminology pitfall</strong> · {deepUnits[unit].misuse}</p>
      <details><summary className="cursor-pointer font-bold">Tricky output and implementation pattern</summary>
        <pre className="mt-2 whitespace-pre-wrap bg-paper p-3 text-sm">{deepUnits[unit].predictions[7][0]}</pre>
        <p className="text-sm">Output · {deepUnits[unit].predictions[7][1]}</p>
        <p className="text-sm">{deepUnits[unit].predictions[7][2].join(' ')}</p>
        <p className="text-sm">Practice pattern · {exercises.find((e) => e.id === deepUnits[unit].assignments[2])?.task}</p>
      </details>
    </div>
    <div className="brutal-border space-y-2 bg-card p-4">
      <h3 className="text-xl font-bold">Weak areas to revisit</h3>
      {Object.entries(state.jsLearning?.weak ?? {}).filter(([, note]) => note.trim()).length
        ? Object.entries(state.jsLearning?.weak ?? {}).filter(([, note]) => note.trim()).map(([id, note]) =>
          <div key={id} className="flex flex-wrap items-center gap-2 border-b-2 border-ink py-2">
            <span>{id} · {note}</span><button className={button} onClick={() => revisit(id)}>Revisit</button>
          </div>)
        : <p className="text-sm">Add a weak area using the manual controls on a topic or subject.</p>}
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
      <h3 className="text-xl font-bold">Questions to review</h3>
      {learning.missed.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{learning.missed.map((q) => <li key={q}>{q}</li>)}</ul> : <p className="text-sm">Missed predictions and interview questions will appear here.</p>}
    </div>
    <div className="flex flex-wrap gap-2">
      <button className={button} onClick={exportProgress}>Export progress and notes</button>
      <button className={button} onClick={() => setConfirm(!confirm)}>Reset JavaScript lab</button>
    </div>
    {confirm && <div className="border-[3px] border-ink bg-card p-4">
      <p>Clear JavaScript topic statuses, indicators, routine, drafts and revision notes?</p>
      <button className={button} onClick={() => { updateJsLearning(emptyLearning); setConfirm(false); }}>Confirm reset</button>{' '}
      <button className={button} onClick={() => setConfirm(false)}>Cancel</button>
    </div>}
  </section>;
}
