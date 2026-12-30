'use client';

import { useState } from 'react';
import { contextTrace, lookupContext, type ContextScenario } from '@/lib/javascript/context-simulation';
import { panelButton as button, panelField as field } from './exercise-panel';

const programs: Record<ContextScenario, string> = {
  nested: 'function outer(n) {\n  function inner(x) { return n + x; }\n  return inner(3);\n}\nouter(n);',
  recursive: 'function factorial(n) {\n  return n <= 1 ? 1 : n * factorial(n - 1);\n}\nfactorial(n);',
  closure: 'function makeCounter(n) {\n  return () => ++n;\n}\nconst next = makeCounter(n);\nnext(); next();',
  bindings: 'function inspect() {\n  var v = 1;\n  let x = 2;\n  return x;\n}\ninspect();',
};

export function ContextSimulator() {
  const [scenario, setScenario] = useState<ContextScenario>('nested');
  const [n, setN] = useState(3);
  const [index, setIndex] = useState(0);
  const [name, setName] = useState('n');
  const steps = contextTrace(scenario, n);
  const step = steps[index] ?? steps[0];
  const frame = (id: number) => step.environments.find((e) => e.id === id)!;
  return <section className="space-y-3 border-[3px] border-ink bg-paper p-4">
    <h4 className="text-xl font-bold">Context simulator</h4>
    <p className="text-sm">A stepwise teaching model of these programs. Stack links follow calls. Outer links follow lexical nesting.</p>
    <label className="block">Program
      <select className={field} value={scenario} onChange={(e) => { setScenario(e.target.value as ContextScenario); setIndex(0); }}>
        <option value="nested">Nested calls</option><option value="recursive">Recursion</option><option value="closure">Retained closure</option><option value="bindings">Declaration initialization</option>
      </select>
    </label>
    <label className="block">n (1–5) <input type="number" min="1" max="5" className={field} value={n} onChange={(e) => { setN(Math.max(1, Math.min(5, Math.floor(Number(e.target.value) || 1)))); setIndex(0); }} /></label>
    <pre className="overflow-auto border-2 border-ink bg-card p-3 text-sm">{programs[scenario]
      .replace('outer(n);', `outer(${n});`)
      .replace('factorial(n);', `factorial(${n});`)
      .replace('makeCounter(n);', `makeCounter(${n});`)}</pre>
    <div className="flex flex-wrap gap-2">
      <button className={button} disabled={!index} onClick={() => setIndex(index - 1)}>Previous</button>
      <button className={button} disabled={index === steps.length - 1} onClick={() => setIndex(index + 1)}>Next</button>
      <button className={button} onClick={() => setIndex(0)}>Reset</button>
    </div>
    <p role="status" className="font-bold">Step {index + 1} / {steps.length} · {step.action}</p>
    <div className="grid gap-3 md:grid-cols-2">
      <div className="border-2 border-ink bg-card p-3">
        <h5 className="font-bold">Active stack · top first</h5>
        <ol className="space-y-1">{[...step.stack].reverse().map((id) => <li key={id} className="border-2 border-ink px-2 py-1 font-mono text-sm">{frame(id).name} #{id}</li>)}</ol>
      </div>
      <div className="border-2 border-ink bg-card p-3">
        <h5 className="font-bold">Recorded environments</h5>
        {step.environments.map((env) => <div key={env.id} className="border-b border-ink/30 py-1 font-mono text-xs">
          <strong>{env.name} #{env.id}</strong> · {step.stack.includes(env.id) ? 'active' : 'returned'} · outer {env.outer === null ? 'none' : '#' + env.outer}
          <p>{Object.entries(env.bindings).map(([key, binding]) => `${key} = ${binding.state === 'uninitialized' ? 'TDZ' : binding.value}`).join(', ') || 'no local bindings'}</p>
        </div>)}
        <p className="mt-2 text-xs">Returned environments remain in this history. A closure can retain a reachable environment.</p>
      </div>
    </div>
    <label className="block">Inspect lexical lookup from the active frame
      <select className={field} value={name} onChange={(e) => setName(e.target.value)}>{['n','x','v','missing'].map((v) => <option key={v}>{v}</option>)}</select>
    </label>
    <ol className="list-decimal pl-5 font-mono text-xs">{lookupContext(step, name).map((line, i) => <li key={i}>{line}</li>)}</ol>
  </section>;
}
