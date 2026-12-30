import type { DeepUnit } from '../deep/types';
type Example = [name: string, code: string, output: string, explanation: string];
const examples: Record<number, [Example, Example]> = {
  1: [
    ['Frontend · render tree', 'function depth(node){return node?1+Math.max(0,...node.children.map(depth)):0}console.log(depth({children:[{children:[]}]}));', '2', 'Nested calls measure the depth of a small UI tree. Use an iterative traversal for unbounded depth.'],
    ['Backend · subtotal', 'function sum(xs){return xs.length?xs[0]+sum(xs.slice(1)):0}console.log(sum([4,6]));', '10', 'The caller receives the result as frames unwind. A loop avoids recursion overhead for long lists.']
  ],
  2: [
    ['Frontend · component factory', 'console.log(label());function label(){return \"ready\"}', 'ready', 'A declaration is initialized before the call.'],
    ['Backend · initialized handler', 'const handler=()=>\"ok\";console.log(handler());', 'ok', 'A function expression is callable after its binding is initialized.']
  ],
  3: [
    ['Frontend · selection state', 'function selection(){let id=null;return {select:x=>id=x,read:()=>id}}const s=selection();s.select(7);console.log(s.read());', '7', 'The two methods share the selection binding.'],
    ['Backend · request counter', 'function counter(){let n=0;return ()=>++n}const a=counter(),b=counter();a();console.log(a(),b());', '2 1', 'Separate factories isolate counters.']
  ],
  4: [
    ['Frontend · component label', 'const locale=\"en\";function label(name){return locale+\":\"+name}console.log(label(\"Ada\"));', 'en:Ada', 'The function reads the enclosing locale and its local parameter.'],
    ['Backend · default limit', 'function page({limit=20}={}){return limit}console.log(page(),page({limit:0}));', '20 0', 'The local default preserves a supplied zero.']
  ],
  5: [
    ['Frontend · localized formatter', 'function formatter(locale){return n=>locale+\":\"+n}console.log(formatter(\"en\")(3));', 'en:3', 'The formatter resolves locale through its outer environment.'],
    ['Backend · request context', 'function handler(id){return ()=>\"request:\"+id}const a=handler(1),b=handler(2);console.log(a(),b());', 'request:1 request:2', 'Each handler retains its own request identifier.']
  ],
  6: [
    ['Frontend · bound action', 'class Button{constructor(){this.count=0}click(){return ++this.count}}const b=new Button();const click=b.click.bind(b);console.log(click());', '1', 'Binding preserves the button instance.'],
    ['Backend · serializer method', 'const row={id:7,label(){return \"#\"+this.id}};console.log(row.label.call({id:8}));', '#8', 'An explicit receiver selects the record.']
  ],
  7: [
    ['Frontend · derived view', 'class View{constructor(n){this.n=n}get label(){return \"#\"+this.n}}console.log(new View(3).label);', '#3', 'The getter computes a view label.'],
    ['Backend · read-only descriptor', 'const row={};Object.defineProperty(row,\"id\",{value:7,enumerable:true});console.log(Object.getOwnPropertyDescriptor(row,\"id\").writable);', 'false', 'The descriptor makes id non-writable.']
  ],
  8: [
    ['Frontend · render scheduling', 'console.log(\"input\");queueMicrotask(()=>console.log(\"update\"));setTimeout(()=>console.log(\"timer\"),0);', 'input\nupdate\ntimer', 'A microtask runs before the timer task.'],
    ['Backend · async response', 'async function load(){console.log(\"start\");await 0;console.log(\"finish\")}load();console.log(\"other\");', 'start\nother\nfinish', 'The handler yields at await.']
  ],
  9: [
    ['Frontend · queued update', 'let n=0;queueMicrotask(()=>n++);Promise.resolve().then(()=>console.log(n));', '1', 'The first queued job updates the value.'],
    ['Backend · chained work', 'Promise.resolve().then(()=>console.log(\"a\")).then(()=>console.log(\"c\"));queueMicrotask(()=>console.log(\"b\"));', 'a\nb\nc', 'The second reaction is enqueued after the first.']
  ],
  10: [
    ['Frontend · load panels', 'Promise.all([Promise.resolve(\"left\"),Promise.resolve(\"right\")]).then(x=>console.log(x.join()));', 'left,right', 'The results retain panel order.'],
    ['Backend · partial results', 'Promise.allSettled([Promise.resolve(1),Promise.reject(\"offline\")]).then(x=>console.log(x.map(r=>r.status).join()));', 'fulfilled,rejected', 'AllSettled reports each operation.']
  ],
  11: [
    ['Frontend · cancel previous load', 'const old=new AbortController();old.abort();const current=new AbortController();console.log(old.signal.aborted,current.signal.aborted);', 'true false', 'A new operation needs a fresh signal.'],
    ['Backend · combine results', 'async function report(){const [a,b]=await Promise.all([Promise.resolve(2),Promise.resolve(3)]);return a+b}report().then(console.log);', '5', 'Independent results are awaited together.']
  ],
  12: [
    ['Frontend · format labels', 'const labels=[2,3].map(n=>\"Item \"+n);console.log(labels.join(\",\"));', 'Item 2,Item 3', 'Map invokes the formatting callback synchronously.'],
    ['Backend · aggregate arguments', 'function total(...amounts){return amounts.reduce((a,b)=>a+b,0)}console.log(total(2,4));', '6', 'Rest parameters collect supplied amounts.']
  ],
  13: [
    ['Frontend · visible labels', 'const rows=[{active:true,n:\"Ada\"},{active:false,n:\"Lin\"}];console.log(rows.filter(r=>r.active).map(r=>r.n).join());', 'Ada', 'Filter selects rows before mapping labels.'],
    ['Backend · order totals', 'const orders=[{n:2},{n:5}];console.log(orders.reduce((sum,o)=>sum+o.n,0));', '7', 'Reduce accumulates the order amounts.']
  ],
  14: [
    ['Frontend · delegated item', 'const path=[\"span\",\"li\",\"ul\"];console.log(path.slice(0,path.indexOf(\"ul\")).find(x=>x===\"li\"));', 'li', 'The model finds the nearest item inside the list.'],
    ['Frontend · dynamic list', 'const items=new Set([\"a\"]);items.add(\"b\");const handle=id=>items.has(id)?id:\"ignored\";console.log(handle(\"b\"));', 'b', 'A shared handler can process a newly added item.']
  ],
  15: [
    ['Frontend · modal path', 'const path=[\"button\",\"modal\",\"page\"];console.log(path.slice(0,path.indexOf(\"modal\")+1).join());', 'button,modal', 'Stopping at the modal prevents later ancestor traversal in the model.'],
    ['Frontend · cancelable action', 'const e={cancelable:true,stopped:false,prevented:false};if(e.cancelable)e.prevented=true;console.log(e.stopped,e.prevented);', 'false true', 'Canceling a default action leaves propagation independent.']
  ],
  16: [
    ['Frontend · search deadline', 'const inputTimes=[0,50,80];console.log(inputTimes.at(-1)+200);', '280', 'The last keystroke determines the trailing deadline.'],
    ['Frontend · stale result', 'const current=3;const responses=[2,3,1];console.log(responses.filter(id=>id===current).join());', '3', 'Only the latest request is accepted.']
  ],
  17: [
    ['Frontend · update theme', 'const state={settings:{theme:\"light\"}};const next={...state,settings:{...state.settings,theme:\"dark\"}};console.log(state.settings.theme,next.settings.theme);', 'light dark', 'Copying the changed path preserves the old state.'],
    ['Backend · defaults', 'const defaults={limit:20};const options={...defaults,...{limit:5}};console.log(options.limit,defaults.limit);', '5 20', 'Overrides replace fields on a fresh object.']
  ],
  18: [
    ['Frontend · bind action', 'const counter={n:1,read(){return this.n}};const action=counter.read.bind(counter);console.log(action());', '1', 'The callback retains the counter receiver.'],
    ['Backend · borrow formatter', 'function label(prefix){return prefix+this.id}console.log(label.apply({id:7},[\"#\"]));', '#7', 'Apply supplies the record as receiver.']
  ],
  19: [
    ['Frontend · locale formatter', 'const format=locale=>n=>locale+\":\"+n;console.log(format(\"en\")(12));', 'en:12', 'The locale is captured for later calls.'],
    ['Backend · tax calculator', 'const tax=rate=>amount=>rate*amount;const standard=tax(0.2);console.log(standard(50));', '10', 'A specialized function retains the rate.']
  ],
  20: [
    ['Frontend · cached labels', 'const m=new Map();function label(id){if(!m.has(id))m.set(id,\"#\"+id);return m.get(id)}console.log(label(2),m.size);', '#2 1', 'The cache stores the computed label.'],
    ['Backend · invalidate result', 'const m=new Map([[\"report\",4]]);m.delete(\"report\");console.log(m.has(\"report\"));', 'false', 'An update can invalidate a stale result.']
  ],
  21: [
    ['Frontend · retained view', 'const view={items:[1,2]};const listener=()=>view.items.length;console.log(listener());', '2', 'A reachable listener can retain its view.'],
    ['Backend · cache release', 'const cache=new Map();const row={id:1};cache.set(row,2);cache.delete(row);console.log(cache.size);', '0', 'Deleting an entry removes the cache’s strong reference.']
  ],
  22: [
    ['Frontend · listener cleanup', 'const listeners=new Set();const handler=()=>1;listeners.add(handler);listeners.delete(handler);console.log(listeners.size);', '0', 'The same reference allows disposal.'],
    ['Backend · byte chunks', 'const chunks=[new Uint8Array([1,2]),new Uint8Array([3])];console.log(chunks.reduce((n,c)=>n+c.byteLength,0));', '3', 'Byte lengths can be accumulated without concatenation.']
  ],
  23: [
    ['Frontend · lazy module', '// format.mjs\nexport const label=n=>\"#\"+n;\n// main.mjs\nconst {label}=await import(\"./format.mjs\");console.log(label(3));', '#3', 'Dynamic import loads the formatter on demand.'],
    ['Backend · shared module', '// count.cjs\nmodule.exports={n:1};\n// main.cjs\nconst a=require(\"./count.cjs\"),b=require(\"./count.cjs\");console.log(a===b);', 'true', 'Both requires share the cached export object.']
  ],
  24: [
    ['Frontend · unique selected IDs', 'const ids=new Set([2,1,2]);console.log([...ids].join());', '2,1', 'Set preserves first insertion order.'],
    ['Backend · count orders', 'const m=new Map();for(const id of [\"a\",\"b\",\"a\"])m.set(id,(m.get(id)??0)+1);console.log(m.get(\"a\"));', '2', 'Map stores counts by key.']
  ],
  25: [
    ['Frontend · paged rows', 'function* rows(xs){for(const x of xs)yield \"#\"+x}const it=rows([1,2]);console.log(it.next().value);', '#1', 'The generator formats a row on demand.'],
    ['Backend · batch IDs', 'function* ids(n){for(let i=0;i<n;i++)yield i}console.log([...ids(3)].join());', '0,1,2', 'The range is produced through the iterator protocol.']
  ],
  26: [
    ['Frontend · parse input', 'function parse(s){try{return JSON.parse(s)}catch{return null}}console.log(parse(\"{\"));', 'null', 'The boundary handles invalid JSON.'],
    ['Backend · await failure', 'async function load(){try{return await Promise.reject(Error(\"offline\"))}catch(e){return e.message}}load().then(console.log);', 'offline', 'The awaited rejection is handled locally.']
  ],
  27: [
    ['Frontend · class handler', 'class View{read(){return this}}const read=new View().read;console.log(read()===undefined);', 'true', 'Class methods use strict this semantics.'],
    ['Backend · module-style function', 'function update(o){\"use strict\";try{o.n=2;return \"ok\"}catch{return \"failed\"}}console.log(update(Object.freeze({n:1})));', 'failed', 'A strict failed write throws.']
  ]
};
export function practicalExamples(index: number): DeepUnit['examples'] { return examples[index] ?? []; }
