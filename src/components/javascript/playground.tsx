'use client';

import { useState, useRef } from 'react';
import { parseExpressionAt } from 'acorn';
import { timingTrace } from '@/lib/javascript/timing';
import { panelButton as button, panelField as field } from './exercise-panel';

const names = ['Scope & closures', 'Hoisting', 'Execution context & stack', 'Event loop', 'Promises & async', 'Copying', 'Map, Set & WeakMap', 'Debounce & throttle', 'Curry, compose & memoize'];

export function JsPlaygrounds() {
  const [selected, setSelected] = useState(0);
  const [reset, setReset] = useState(0);
  const Experiments = [Scope, Hoisting, Stack, EventLoop, Promises, Copying, Collections, Timing, Functions];
  const Experiment = Experiments[selected];
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Visual playgrounds</h2>
    <p>Choose an experiment. Reset restores its initial state.</p>
    <div className="flex flex-wrap gap-2">{names.map((name, i) => <button key={name} className={`${button} ${selected === i ? 'bg-yellow' : ''}`} onClick={() => { setSelected(i); setReset(0); }}>{name}</button>)}</div>
    <article className="brutal-border space-y-4 bg-card p-5 shadow-brutal">
      <div className="flex items-center justify-between gap-2"><h3 className="text-xl font-bold">{names[selected]}</h3><button className={button} onClick={() => setReset(reset + 1)}>Reset</button></div>
      <Experiment key={`${selected}-${reset}`} />
    </article>
  </section>;
}

function Out({ children }: { children: React.ReactNode }) {
  return <pre className="overflow-auto whitespace-pre-wrap border-[3px] border-ink bg-paper p-3 text-sm">{children}</pre>;
}

function Scope() {
  const [kind, setKind] = useState('let');
  const [depth, setDepth] = useState(2);
  const [closures, setClosures] = useState<{ read: () => number; increment: () => number; label: string }[]>([]);
  const [values, setValues] = useState<number[]>([]);
  function create() {
    // Each factory call owns a binding. var shares the loop binding within one batch.
    const batch: { read: () => number; increment: () => number; label: string }[] = [];
    function capture(read: () => number, increment: () => number, label: string) { batch.push({ read, increment, label }); }
    if (kind === 'var') {
      for (var i = 0; i < 3; i++) capture(() => i, () => ++i, 'shared var');
    } else if (kind === 'let') {
      for (let i = 0; i < 3; i++) capture(() => i, () => ++i, 'per-iteration let');
    } else {
      for (const i of [0, 1, 2]) capture(() => i, () => i, 'per-iteration const');
    }
    const next = [...closures, ...batch];
    setClosures(next); setValues(next.map((c) => c.read()));
  }
  function nestedScopes(level: number): { read: () => number; outer?: () => number }[] {
    const scopes: { read: () => number; outer?: () => number }[] = [];
    function enter(n: number, outer?: () => number) {
      const x = n;
      const read = () => x;
      scopes.push({ read, outer });
      if (n < level) enter(n + 1, read);
    }
    enter(1);
    return scopes.reverse();
  }
  const shadow = nestedScopes(depth).map((scope) => `x = ${scope.read()} · outer x = ${scope.outer?.() ?? 'none'}`);
  return <div className="space-y-3">
    <p>Each batch creates three closures. Compare their captured bindings and mutate a selected binding. Separate batches have separate environments.</p>
    <label>Declaration <select className={field} value={kind} onChange={(e) => setKind(e.target.value)}><option>let</option><option>var</option><option>const</option></select></label>
    <button className={button} onClick={create}>Create batch</button>
    <label className="block">Nested scopes <input type="range" min="1" max="5" value={depth} onChange={(e) => setDepth(Number(e.target.value))} /></label>
    <Out>{`Lookup from innermost scope\n${shadow.join('\n↓ outer link\n')}\nResolved x = ${depth}`}</Out>
    {closures.map((c, i) => <div key={i} className="flex flex-wrap items-center gap-3 border-b-2 border-ink py-2">
      <span className="font-mono text-sm">Closure {i + 1} · {c.label} · {values[i]}</span>
      <button className={button} disabled={c.label.includes('const')} onClick={() => { c.increment(); setValues(closures.map((v) => v.read())); }}>Increment binding</button>
    </div>)}
    <p className="text-sm text-ink-soft">A var loop shares one function-scoped binding. A let loop creates per-iteration bindings. Const bindings cannot be reassigned.</p>
  </div>;
}

const hoistCases: Record<string, [string, string, string[]]> = {
  var: ['console.log(x);\nvar x = 3;', 'undefined', ['Create and initialize the var binding to undefined.', 'Read x before the assignment.', 'Assign 3.']],
  let: ['console.log(x);\nlet x = 3;', 'ReferenceError', ['Create an uninitialized lexical binding.', 'Reading it before initialization throws.']],
  const: ['console.log(x);\nconst x = 3;', 'ReferenceError', ['Create an uninitialized lexical binding.', 'The read occurs in the temporal dead zone.']],
  declaration: ['console.log(f());\nfunction f(){return 3;}', '3', ['Initialize the function declaration during instantiation.', 'Call the function and return 3.']],
  expression: ['console.log(f());\nvar f = function(){return 3;};', 'TypeError', ['Initialize var f to undefined.', 'Calling undefined throws before assignment.']],
};
function Hoisting() {
  const [kind, setKind] = useState('var');
  const [answer, setAnswer] = useState('');
  const [show, setShow] = useState(false);
  const [code, result, steps] = hoistCases[kind];
  return <div className="space-y-3">
    <select className={field} value={kind} onChange={(e) => { setKind(e.target.value); setShow(false); setAnswer(''); }}>{Object.keys(hoistCases).map((k) => <option key={k}>{k}</option>)}</select>
    <Out>{code}</Out>
    <input className={field} value={answer} onChange={(e) => { setAnswer(e.target.value); setShow(false); }} placeholder="Predict output or error" />
    <button className={button} disabled={!answer.trim()} onClick={() => setShow(true)}>Trace execution</button>
    {show && <div><p>Result · {result} · {answer.trim() === result ? 'Correct' : 'Compare your prediction'}</p><ol className="list-decimal pl-5">{steps.map((s) => <li key={s}>{s}</li>)}</ol></div>}
  </div>;
}

type Frame = { n: number; phase: 'create' | 'call' | 'return'; child?: number; result?: number };
function Stack() {
  const [n, setN] = useState(4);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [result, setResult] = useState<number | null>(null);
  const [trace, setTrace] = useState('Ready');
  function step() {
    const next = frames.map((f) => ({ ...f }));
    const top = next[next.length - 1];
    if (!top) return;
    if (top.phase === 'create') { top.phase = 'call'; setTrace(`Create local n = ${top.n}.`); }
    else if (top.phase === 'call' && top.n > 1) { top.phase = 'return'; next.push({ n: top.n - 1, phase: 'create' }); setTrace(`Call factorial(${top.n - 1}) and push a frame.`); }
    else {
      const value = top.n <= 1 ? 1 : top.n * (top.child ?? 1);
      next.pop();
      if (next.length) next[next.length - 1].child = value;
      else setResult(value);
      setTrace(`Return ${value} from factorial(${top.n}); pop the frame.`);
    }
    setFrames(next);
  }
  return <div className="space-y-3">
    <Out>{'function factorial(n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}'}</Out>
    <label>Input n (1–12) <input type="number" min="1" max="12" className={field} value={n} onChange={(e) => setN(Math.min(12, Math.max(1, Number(e.target.value) || 1)))} /></label>
    <button className={button} onClick={() => { setFrames([{ n: Math.floor(n), phase: 'create' }]); setResult(null); setTrace('Push the initial frame.'); }}>Start call</button>
    <button className={button} disabled={!frames.length} onClick={step}>Step</button>
    <Out>{`Stack · top first\n${[...frames].reverse().map((f) => `factorial(${f.n}) · ${f.phase} · child=${f.child ?? '—'}`).join('\n↓\n') || '(empty)'}\nglobal\n${trace}\nResult: ${result ?? '—'}`}</Out>
    <p className="text-sm">Each call has its own local n. Deep recursion can exceed the engine’s stack limit. This model caps n for readability.</p>
  </div>;
}

type Work = { id: number; kind: 'sync' | 'promise' | 'microtask' | 'timer' };
function EventLoop() {
  const [work, setWork] = useState<Work[]>([]);
  const [sync, setSync] = useState<Work[]>([]);
  const [micro, setMicro] = useState<Work[]>([]);
  const [timers, setTimers] = useState<Work[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const [started, setStarted] = useState(false);
  const [last, setLast] = useState('Script not started');
  function start() {
    setSync(work.filter((w) => w.kind === 'sync'));
    setMicro(work.filter((w) => w.kind === 'promise' || w.kind === 'microtask'));
    setTimers(work.filter((w) => w.kind === 'timer'));
    setLog([]); setStarted(true); setLast('Run the script’s synchronous statements first.');
  }
  function step() {
    const source = sync.length ? sync : micro.length ? micro : timers;
    if (!source.length) return;
    const [next] = source;
    const phase = sync.length ? 'synchronous stack' : micro.length ? 'microtask checkpoint' : 'timer task';
    if (sync.length) setSync(sync.slice(1)); else if (micro.length) setMicro(micro.slice(1)); else setTimers(timers.slice(1));
    setLog([...log, `${next.kind} #${next.id}`]);
    setLast(`Execute #${next.id} from the ${phase}. ${phase === 'timer task' ? 'Check microtasks again after the task.' : 'Finish this work before selecting the next item.'}`);
  }
  const queue = (items: Work[]) => items.map((w) => `${w.kind} #${w.id}`).join(', ') || 'empty';
  return <div className="space-y-3">
    <p>Add statements in script order. Promise reactions and queueMicrotask callbacks share the microtask queue in this browser model. Timers have equal delay.</p>
    <div className="flex flex-wrap gap-2">{(['sync','promise','microtask','timer'] as const).map((kind) =>
      <button key={kind} className={button} disabled={started} onClick={() => setWork([...work, { id: work.length + 1, kind }])}>Add {kind}</button>
    )}</div>
    <Out>{`Script order: ${queue(work)}\nStack: ${queue(sync)}\nMicrotasks: ${queue(micro)}\nTimers: ${queue(timers)}\nOutput: ${log.join(' → ') || '—'}\n${last}`}</Out>
    <button className={button} disabled={started || !work.length} onClick={start}>Start script</button>{' '}
    <button className={button} disabled={!started || !(sync.length || micro.length || timers.length)} onClick={step}>Step</button>
  </div>;
}

function Promises() {
  const [first, setFirst] = useState('fulfill');
  const [second, setSecond] = useState('reject');
  const [method, setMethod] = useState('chain');
  const [trace, setTrace] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  async function run() {
    const events = ['Create A and B as pending'];
    setTrace([...events]); setBusy(true);
    const create = (name: string, outcome: string, ms: number) => new Promise<string>((resolve, reject) => {
      window.setTimeout(() => {
        events.push(`${name}: ${outcome === 'fulfill' ? 'fulfilled' : 'rejected'}`);
        setTrace([...events]);
        if (outcome === 'fulfill') resolve(name); else reject(new Error(name + ' failed'));
      }, ms);
    });
    const a = create('A', first, 40), b = create('B', second, 100);
    // Attach handlers immediately to both promises, including in single-chain mode.
    void b.catch(() => {});
    try {
      let result: unknown;
      if (method === 'all') result = await Promise.all([a,b]);
      else if (method === 'race') result = await Promise.race([a,b]);
      else if (method === 'allSettled') result = await Promise.allSettled([a,b]);
      else if (method === 'await') {
        try { result = [await a, await b]; }
        catch (error) { events.push('await throws into catch'); result = String(error); }
      } else {
        result = await a.then((v) => { events.push('then: ' + v); return v + '!'; })
          .catch((error) => { events.push('catch: ' + String(error)); return 'recovered'; })
          .finally(() => { events.push('finally runs'); });
      }
      events.push('Result: ' + JSON.stringify(result));
    } catch (error) { events.push('Rejected: ' + String(error)); }
    setTrace([...events]); setBusy(false);
  }
  const select = (value: string, change: (v: string) => void, options: string[]) => <select className={field} value={value} onChange={(e) => change(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>;
  return <div className="space-y-3">
    <p>A settles after 40 ms and B after 100 ms. Observe native promise reactions and async error handling.</p>
    <label className="block">A {select(first,setFirst,['fulfill','reject'])}</label>
    <label className="block">B {select(second,setSecond,['fulfill','reject'])}</label>
    <label className="block">Operation {select(method,setMethod,['chain','await','all','race','allSettled'])}</label>
    <button className={button} disabled={busy} onClick={() => void run()}>Run promises</button>
    <Out>{trace.join('\n') || 'No promises created yet.'}</Out>
    <p className="text-sm">Chain uses A with then, catch and finally. Combinators observe both inputs. A rejection does not cancel the other promise.</p>
  </div>;
}

function Copying() {
  const [graph, setGraph] = useState(() => {
    const original = { nested: { count: 1 }, list: [1,2], self: null as unknown };
    original.self = original;
    return { original, shallow: { ...original }, deep: structuredClone(original) };
  });
  const [message, setMessage] = useState('');
  function change(which: 'original' | 'shallow' | 'deep') {
    setGraph((old) => {
      const original = structuredClone(old.original);
      const deep = structuredClone(old.deep);
      const shallow = { ...original };
      const next = { original, shallow, deep };
      next[which].nested.count++;
      next[which].list.push(next[which].nested.count);
      return next;
    });
  }
  return <div className="space-y-3">
    <p>The original has a self-reference. Shallow spread shares its nested object and array. The deep clone has its own graph.</p>
    <div className="flex flex-wrap gap-2">{(['original','shallow','deep'] as const).map((k) => <button key={k} className={button} onClick={() => change(k)}>Mutate {k}</button>)}</div>
    <Out>{`Original: ${graph.original.nested.count} · [${graph.original.list}]\nShallow: ${graph.shallow.nested.count} · [${graph.shallow.list}]\nDeep: ${graph.deep.nested.count} · [${graph.deep.list}]\noriginal.nested === shallow.nested: ${graph.original.nested === graph.shallow.nested}\noriginal.nested === deep.nested: ${graph.original.nested === graph.deep.nested}\noriginal.self === original: ${graph.original.self === graph.original}\n deep.self === deep: ${graph.deep.self === graph.deep}`}</Out>
    <button className={button} onClick={() => { try { JSON.stringify(graph.original); setMessage('Serialized'); } catch (e) { setMessage('JSON: ' + String(e)); } }}>Try JSON on cycle</button>
    <button className={button} onClick={() => { try { structuredClone({ fn() {} }); setMessage('Cloned'); } catch (e) { setMessage('Function: ' + String(e)); } }}>Clone a function</button>
    {message && <p role="status" className="break-words text-sm">{message}</p>}
  </div>;
}

function Collections() {
  const [map, setMap] = useState(() => new Map<unknown, string>());
  const [set, setSet] = useState(() => new Set<unknown>());
  const [weak] = useState(() => new WeakMap<object, string>());
  const [objects] = useState(() => [ { id: 1 }, { id: 1 } ]);
  const [mode, setMode] = useState('string');
  const [text, setText] = useState('a');
  const [result, setResult] = useState('');
  const [weakLog, setWeakLog] = useState<string[]>([]);
  const key = mode === 'object A' ? objects[0] : mode === 'object B' ? objects[1] : mode === 'number' ? Number(text) : text;
  const label = (k: unknown) => k === objects[0] ? 'object A' : k === objects[1] ? 'object B' : JSON.stringify(k);
  return <div className="space-y-3">
    <p>Object A and B both contain id 1 but have different identities. Map and Set compare them by identity. WeakMap accepts these objects as keys.</p>
    <select className={field} value={mode} onChange={(e) => setMode(e.target.value)}>{['string','number','object A','object B'].map((m) => <option key={m}>{m}</option>)}</select>
    {mode !== 'object A' && mode !== 'object B' && <input className={field} value={text} onChange={(e) => setText(e.target.value)} />}
    <div className="flex flex-wrap gap-2">
      <button className={button} onClick={() => { setMap(new Map(map).set(key,'value')); setSet(new Set(set).add(key)); if (typeof key === 'object') { weak.set(key,'value'); setWeakLog([...weakLog, 'set ' + label(key)]); } }}>Add</button>
      <button className={button} onClick={() => { const m=new Map(map), s=new Set(set); m.delete(key); s.delete(key); setMap(m); setSet(s); if (typeof key === 'object') { weak.delete(key); setWeakLog([...weakLog, 'delete ' + label(key)]); } }}>Delete</button>
      <button className={button} onClick={() => setResult(`Map.has: ${map.has(key)} · Set.has: ${set.has(key)} · WeakMap: ${typeof key === 'object' ? weak.has(key) : 'ineligible key'}`)}>Check key</button>
    </div>
    <Out>{`Map: ${[...map.keys()].map(label).join(', ') || 'empty'}\nSet: ${[...set].map(label).join(', ') || 'empty'}\nWeakMap operations: ${weakLog.join(', ') || 'none'}\n${result}`}</Out>
    <p className="text-sm">The weak operation log records your actions. WeakMap itself cannot be enumerated.</p>
  </div>;
}

function Timing() {
  const [mode, setMode] = useState<'debounce'|'throttle'>('debounce');
  const [wait, setWait] = useState(100);
  const [interval, setIntervalMs] = useState(40);
  const [count, setCount] = useState(5);
  const [leading, setLeading] = useState(false);
  const [trailing, setTrailing] = useState(true);
  const times = Array.from({ length: count }, (_, i) => i * interval);
  const calls = timingTrace(times, wait, mode, leading, trailing);
  const scale = Math.max(1, ...times, ...calls);
  return <div className="space-y-3">
    <p>Generate a burst of events and adjust the invocation policy. The deterministic clock processes timers before events at the same timestamp.</p>
    <select className={field} value={mode} onChange={(e) => setMode(e.target.value as 'debounce'|'throttle')}><option>debounce</option><option>throttle</option></select>
    {[[ 'Delay (ms)', wait, setWait, 1, 2000 ], ['Event spacing (ms)', interval, setIntervalMs, 1, 2000], ['Event count', count, setCount, 1, 30]].map(([label, val, setter, min, max]) =>
      <label key={String(label)} className="block">{String(label)} <input className={field} type="number" min={Number(min)} max={Number(max)} value={Number(val)} onChange={(e) => (setter as (n: number) => void)(Math.max(Number(min), Math.min(Number(max), Math.floor(Number(e.target.value) || 0))))} /></label>
    )}
    <label className="mr-4"><input type="checkbox" checked={leading} onChange={(e) => setLeading(e.target.checked)} /> Leading</label>
    <label><input type="checkbox" checked={trailing} onChange={(e) => setTrailing(e.target.checked)} /> Trailing</label>
    {([['Events', times], ['Invocations', calls]] as [string, number[]][]).map(([label, values]) => <div key={label}>
      <p className="font-bold">{label} · {values.length}</p>
      <div className="relative h-9 border-b-[3px] border-ink bg-paper">{values.map((t, i) => <span key={i} title={`${t} ms`} className="absolute bottom-0 h-6 w-1 bg-blue" style={{ left: `${t / scale * 98}%` }} />)}</div>
      <p className="break-words font-mono text-xs">{values.join(', ') || 'none'} ms</p>
    </div>)}
    <p className="text-sm">Debounce waits for a quiet period. Throttle limits invocation frequency. With both options off, no calls run.</p>
  </div>;
}

type ArithmeticNode = { type: string; value?: number; name?: string; operator?: string; left?: ArithmeticNode; right?: ArithmeticNode; argument?: ArithmeticNode };
function evaluateExpression(source: string, x: number): number {
  const expression = source.trim().replace(/^x\s*=>\s*/, '');
  const ast = parseExpressionAt(expression, 0, { ecmaVersion: 2022 }) as unknown as ArithmeticNode;
  function visit(node: ArithmeticNode): number {
    if (node.type === 'Literal' && typeof node.value === 'number') return node.value;
    if (node.type === 'Identifier' && node.name === 'x') return x;
    if (node.type === 'UnaryExpression' && node.argument && (node.operator === '+' || node.operator === '-')) return (node.operator === '-' ? -1 : 1) * visit(node.argument);
    if (node.type === 'BinaryExpression' && node.left && node.right) {
      const a = visit(node.left), b = visit(node.right);
      switch (node.operator) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case '%': return a % b;
        case '**': return a ** b;
      }
    }
    throw new Error('Use x, numbers and arithmetic operators.');
  }
  const result = visit(ast);
  if (!Number.isFinite(result)) throw new Error('Result must be finite.');
  return result;
}

function Functions() {
  const [expressions, setExpressions] = useState('x + 1, x * 2');
  const [input, setInput] = useState('3');
  const [output, setOutput] = useState('');
  const [args, setArgs] = useState('');
  const [collected, setCollected] = useState<number[]>([]);
  const [arity, setArity] = useState(3);
  const [clock, setClock] = useState(0);
  const [ttl, setTtl] = useState(1000);
  const cache = useRef(new Map<string, { value: number; expires: number }>());
  const [stats, setStats] = useState({ hits: 0, misses: 0 });
  function run(memo: boolean) {
    try {
      const value = Number(input);
      const fns = expressions.split(',').map((s) => s.trim()).filter(Boolean);
      if (!fns.length || !input.trim() || !Number.isFinite(value)) throw new Error('Enter a number and at least one expression.');
      const key = JSON.stringify([fns, value]);
      const hit = cache.current.get(key);
      if (memo && hit && hit.expires > clock) {
        setStats((s) => ({ ...s, hits: s.hits + 1 })); setOutput(`Cache hit → ${hit.value}`); return;
      }
      let result = value;
      const trace: string[] = [];
      for (const fn of [...fns].reverse()) { const before = result; result = evaluateExpression(fn, result); trace.push(`${fn}: ${before} → ${result}`); }
      if (memo) { cache.current.set(key, { value: result, expires: clock + ttl }); setStats((s) => ({ ...s, misses: s.misses + 1 })); }
      setOutput((memo ? 'Cache miss\n' : '') + trace.join('\n'));
    } catch (e) { setOutput(String(e)); }
  }
  return <div className="space-y-3">
    <p>Enter unary arithmetic functions using x, separated by commas. Composition evaluates right to left. The memoized form uses a controlled clock.</p>
    <label className="block">Functions <input className={field} value={expressions} onChange={(e) => setExpressions(e.target.value)} /></label>
    <label className="block">Input <input className={field} value={input} onChange={(e) => setInput(e.target.value)} /></label>
    <button className={button} onClick={() => run(false)}>Compose</button>{' '}
    <button className={button} onClick={() => run(true)}>Memoized compose</button>
    <label className="block">TTL (ms) <input className={field} type="number" min="1" value={ttl} onChange={(e) => setTtl(Math.max(1, Number(e.target.value) || 1))} /></label>
    <button className={button} onClick={() => setClock(clock + 1000)}>Advance clock 1000 ms</button>{' '}
    <button className={button} onClick={() => { cache.current.clear(); setStats({ hits: 0, misses: 0 }); }}>Clear cache</button>
    <Out>{`Clock: ${clock} ms · hits: ${stats.hits} · misses: ${stats.misses}\n${output || 'Run a composition.'}`}</Out>
    <h4 className="font-bold">Curried sum</h4>
    <label>Arity <select className={field} value={arity} onChange={(e) => { setArity(Number(e.target.value)); setCollected([]); }}><option>2</option><option>3</option><option>4</option></select></label>
    <input className={field} placeholder="Numbers separated by commas" value={args} onChange={(e) => setArgs(e.target.value)} />
    <button className={button} onClick={() => {
      const next = args.split(',').map((s) => Number(s.trim()));
      if (!args.trim() || next.some((n) => !Number.isFinite(n))) return;
      setCollected([...collected, ...next]); setArgs('');
    }}>Apply arguments</button>{' '}
    <button className={button} onClick={() => setCollected([])}>Clear arguments</button>
    <Out>{`Captured: ${collected.join(', ') || 'none'}\n${collected.length >= arity ? 'Sum: ' + collected.slice(0, arity).reduce((a,b) => a+b, 0) : 'Waiting for ' + (arity-collected.length) + ' argument(s)'}`}</Out>
  </div>;
}
