'use client';

import { useState } from 'react';

const names = ['Scope & closures', 'Hoisting', 'Call stack', 'Event loop', 'Promises', 'Copying', 'Map & Set', 'Debounce & throttle', 'Currying & compose'];
const button = 'btn min-h-[36px] px-3 py-1 text-sm';
const field = 'border-[3px] border-ink bg-paper px-3 py-2 font-mono text-sm';

export function JsPlaygrounds() {
  const [selected, setSelected] = useState(0);
  const [reset, setReset] = useState(0);
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Visual playgrounds</h2>
    <p className="text-ink-soft">Each playground starts fresh. Reset any experiment whenever you like.</p>
    <div className="flex flex-wrap gap-2">{names.map((name, i) =>
      <button key={name} className={`${button} ${selected === i ? 'bg-yellow' : ''}`} onClick={() => { setSelected(i); setReset(0); }}>{name}</button>
    )}</div>
    <div className="brutal-border bg-card p-4 shadow-brutal">
      <div className="mb-4 flex items-center justify-between gap-3"><h3 className="text-xl font-bold">{names[selected]}</h3>
        <button className={button} onClick={() => setReset((n) => n + 1)}>Reset</button></div>
      <Experiment key={`${selected}-${reset}`} index={selected} />
    </div>
  </section>;
}

function Output({ children }: { children: React.ReactNode }) {
  return <pre className="mt-4 overflow-auto whitespace-pre-wrap border-[3px] border-ink bg-paper p-3 text-sm">{children}</pre>;
}

function Experiment({ index }: { index: number }) {
  const [mode, setMode] = useState(index === 4 ? 'all' : 'let');
  const [value, setValue] = useState('1');
  const [prediction, setPrediction] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [items, setItems] = useState<string[]>([]);
  const [done, setDone] = useState('');
  const [copies, setCopies] = useState(() => {
    const original = { nested: { count: 1 } };
    return { original, shallow: { ...original }, deep: structuredClone(original) };
  });
  const [entries, setEntries] = useState<[string, string][]>([]);
  const [ticks, setTicks] = useState<number[]>([]);
  const [delay, setDelay] = useState('100');
  const [events, setEvents] = useState('0, 40, 80, 200');
  const [input, setInput] = useState('');
  const [operation, setOperation] = useState('double');
  const [number, setNumber] = useState('3');
  const choices = (options: string[]) => <select className={field} value={mode} onChange={(e) => { setMode(e.target.value); setRevealed(false); setDone(''); }}>{options.map((o) => <option key={o}>{o}</option>)}</select>;
  if (index === 0) return <div className="space-y-3">
    <p>Choose a declaration inside a block. A closure defined there retains access to its lexical bindings.</p>
    {choices(['let', 'const', 'var'])} <input className={field} aria-label="Inner value" value={value} onChange={(e) => setValue(e.target.value)} />
    <Output>{`Outer x = "outer"\n{ ${mode} x = ${JSON.stringify(value)}; read = () => x; }\nInside closure reads: ${JSON.stringify(value)}\nOutside reads: ${mode === 'var' ? JSON.stringify(value) : '"outer"'}`}</Output>
    <p className="text-sm text-ink-soft">{mode === 'var' ? 'var belongs to the enclosing function scope.' : 'The block binding shadows the outer binding.'}</p>
  </div>;
  if (index === 1) {
    const result = mode === 'var' ? 'undefined' : 'ReferenceError';
    return <div className="space-y-3">{choices(['let', 'const', 'var'])}
      <Output>{`console.log(x);\n${mode} x = 3;`}</Output>
      <input className={field} placeholder="Predict output or error" value={prediction} onChange={(e) => setPrediction(e.target.value)} />
      <button className={button} onClick={() => setRevealed(true)}>Reveal execution order</button>
      {revealed && <Output>{`Prediction: ${prediction || '—'}\nResult: ${result}\n1. Create binding\n2. Read x\n3. Reach declaration if no error`}</Output>}
    </div>;
  }
  if (index === 2) return <div className="space-y-3"><p>Push named frames and return from the top frame.</p>
    <input className={field} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Function name" />
    <button className={button} disabled={!input.trim()} onClick={() => { setItems([...items, input.trim()]); setInput(''); }}>Push call</button>
    <button className={button} disabled={!items.length} onClick={() => setItems(items.slice(0, -1))}>Return</button>
    <Output>{[...items].reverse().concat('global').join('\n↑\n')}</Output>
  </div>;
  if (index === 3) return <div className="space-y-3"><p>Add work in scheduling order, then run the simulated browser loop.</p>
    {['sync', 'microtask', 'timer'].map((kind) => <button key={kind} className={button} onClick={() => { setItems([...items, kind]); setDone(''); }}>Add {kind}</button>)}
    <Output>{items.map((item, i) => `${i + 1}. ${item}`).join('\n') || 'Queue is empty'}</Output>
    <button className={button} onClick={() => setDone(['sync', 'microtask', 'timer'].flatMap((k) => items.map((v, i) => v === k ? `${i + 1}. ${v}` : '').filter(Boolean)).join('\n') || 'No work')}>Run loop</button>
    {done && <Output>{done}</Output>}
  </div>;
  if (index === 4) return <div className="space-y-3"><p>Run native promise combinators with two settled inputs.</p>
    {choices(['all', 'race', 'allSettled', 'resolve', 'reject'])}
    <select className={field} value={value} onChange={(e) => setValue(e.target.value)}><option value="1">Both fulfill</option><option value="0">Second rejects</option></select>
    <button className={button} onClick={async () => {
      const a = Promise.resolve('A'), b = value === '0' ? Promise.reject('B failed') : Promise.resolve('B');
      void b.catch(() => {});
      try {
        const result = mode === 'all' ? await Promise.all([a, b]) : mode === 'race' ? await Promise.race([a, b])
          : mode === 'allSettled' ? await Promise.allSettled([a, b]) : mode === 'resolve' ? await a : await b.then(() => Promise.reject('Example rejection'));
        setDone(JSON.stringify(result, null, 2));
      } catch (error) { setDone(`Rejected: ${String(error)}`); }
    }}>Simulate</button>{done && <Output>{done}</Output>}
  </div>;
  if (index === 5) return <div className="space-y-3"><p>Mutate the shallow or deep copy and inspect the original.</p>
    <button className={button} onClick={() => setCopies((previous) => {
      const original = structuredClone(previous.original);
      const shallow = { ...original };
      shallow.nested.count++;
      return { original, shallow, deep: structuredClone(previous.deep) };
    })}>Mutate shallow</button>
    <button className={button} onClick={() => setCopies((previous) => {
      const original = structuredClone(previous.original);
      const deep = structuredClone(previous.deep);
      deep.nested.count++;
      return { original, shallow: { ...original }, deep };
    })}>Mutate deep</button>
    <Output>{`Original: ${copies.original.nested.count}\nShallow: ${copies.shallow.nested.count} (shared child)\nDeep: ${copies.deep.nested.count} (independent child)`}</Output>
  </div>;
  if (index === 6) return <div className="space-y-3"><p>Use each entry’s text as both key and value. The Set contains unique keys.</p>
    <input className={field} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Key" />
    <button className={button} onClick={() => { if (input) { setEntries([...new Map([...entries, [input, input] as [string, string]]).entries()]); setInput(''); } }}>Add</button>
    <button className={button} onClick={() => setEntries(entries.filter(([key]) => key !== input))}>Remove key</button>
    <Output>{`Map: ${JSON.stringify(entries)}\nSet: ${JSON.stringify([...new Set(entries.map(([key]) => key))])}`}</Output>
  </div>;
  if (index === 7) return <div className="space-y-3"><p>Enter event times in milliseconds. Debounce uses trailing execution and throttle uses leading execution.</p>
    <input className={field} value={events} onChange={(e) => setEvents(e.target.value)} aria-label="Event times" />
    <input className={`${field} w-24`} type="number" min="1" value={delay} onChange={(e) => setDelay(e.target.value)} aria-label="Delay in milliseconds" />
    <button className={button} onClick={() => {
      const times = events.split(',').map(Number), wait = Number(delay);
      if (!Number.isFinite(wait) || wait <= 0 || times.some((t, i) => !Number.isFinite(t) || t < 0 || (i > 0 && t < times[i - 1]))) { setDone('Enter increasing nonnegative times and a positive delay.'); return; }
      const debounced = times.filter((t, i) => i === times.length - 1 || times[i + 1] >= t + wait).map((t) => t + wait);
      const throttled: number[] = []; for (const t of times) if (!throttled.length || t >= throttled[throttled.length - 1] + wait) throttled.push(t);
      setTicks(times); setDone(`Debounce: ${debounced.join(', ')} ms\nThrottle: ${throttled.join(', ')} ms`);
    }}>Simulate timeline</button>
    {done && <Output>{`Events: ${ticks.join(' → ')}\n${done}`}</Output>}
  </div>;
  return <div className="space-y-3"><p>Compare a curried addition with right-to-left composition.</p>
    <input className={`${field} w-24`} type="number" value={number} onChange={(e) => setNumber(e.target.value)} />
    <select className={field} value={operation} onChange={(e) => setOperation(e.target.value)}><option value="double">Double after increment</option><option value="square">Square after increment</option></select>
    <Output>{`curry(add)(2)(${number}) = ${((a: number) => (b: number) => a + b)(2)(Number(number))}\ncompose(${operation}, increment)(${number}) = ${operation === 'double' ? (Number(number) + 1) * 2 : (Number(number) + 1) ** 2}`}</Output>
  </div>;
}
