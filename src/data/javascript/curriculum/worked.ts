import type { DeepUnit } from '../deep/types';

type Row = [code: string, output: string, explanation: string];
// Seven additional worked examples complement the six introductory examples.
const rows: Record<number, Row[]> = {
  1: [
    ['function f(n){return n?f(n-1)+1:0}console.log(f(4));','4','Four pending additions unwind from the base case.'],
    ['function a(){return b()}function b(){throw 1}try{a()}catch(e){console.log(e)}','1','The throw removes b and a before the catch.'],
    ['function f(){try{throw 1}finally{throw 2}}try{f()}catch(e){console.log(e)}','2','The finally throw replaces the first throw.'],
    ['function total(items){return items.reduce((a,b)=>a+b,0)}function report(){return total([2,5])}console.log(report());','7','The report waits for total to return.'],
    ['function visit(n){return n===0?0:1+visit(n-1)}console.log(visit(3));','3','A bounded traversal unwinds three calls.'],
    ['function f(){return\n  2}console.log(f());','undefined','Automatic semicolon insertion ends the return.'],
    ['function f(){try{return 1}finally{return 3}}console.log(f());','3','The finally completion takes precedence.']
  ],
  2: [
    ['function f(){return typeof x;var x=1}console.log(f());','undefined','The local var starts as undefined.'],
    ['function f(){try{return x}finally{}let x=1}try{f()}catch(e){console.log(e.name)}','ReferenceError','The lexical binding remains uninitialized.'],
    ['function f(){return g();function g(){return 5}}console.log(f());','5','The declaration initializes g during instantiation.'],
    ['function label(){const prefix=\"id:\";return prefix+id;var id=2}console.log(label());','id:undefined','The var exists before its assignment executes.'],
    ['function make(){const f=()=>n;const n=7;return f}console.log(make()());','7','Creating the closure does not read n until invocation.'],
    ['function f(){const g=()=>1;return g()}console.log(f());','1','The expression is initialized before the call.'],
    ['let n=2;{try{console.log(n)}catch(e){console.log(e.name)}let n=3}','ReferenceError','The inner declaration shadows n from block entry.']
  ],
  3: [
    ['function make(){let n=0;return {up:()=>++n,down:()=>--n}}const a=make();a.up();console.log(a.down());','0','Both methods share the same binding.'],
    ['function f(){let n=0;return ()=>n++}const a=f();console.log(a(),a(),f()());','0 1 0','Post-increment and separate factories produce distinct results.'],
    ['const f=[];for(let i=0;i<3;i++)f.push(()=>i*2);console.log(f.map(x=>x()).join());','0,2,4','Per-iteration bindings are retained.'],
    ['function price(rate){return n=>n*rate}const tax=price(0.5);console.log(tax(6));','3','The formatter retains its rate.'],
    ['function cache(){const m=new Map();return x=>{if(!m.has(x))m.set(x,x*x);return m.get(x)}}console.log(cache()(4));','16','The returned function retains its cache.'],
    ['let x=1;const f=()=>x;x=7;console.log(f());','7','A closure observes the current binding.'],
    ['const a=[];for(var i=0;i<2;i++)a.push((n=>()=>n)(i));console.log(a[0](),a[1]());','0 1','The factory creates a fresh binding each time.']
  ],
  4: [
    ['function f(){var n=1;{var n=2}return n}console.log(f());','2','Both var declarations share a function binding.'],
    ['let n=2;function f(n=3){return n}console.log(f(),n);','3 2','The parameter shadows the outer binding.'],
    ['function f(a=2,b=a+2){return b}console.log(f());','4','The second default reads the initialized first parameter.'],
    ['function format({n=0}={}){return n}console.log(format(),format({n:5}));','0 5','Parameter defaults initialize the local binding.'],
    ['const a={n:1};function change(x){x.n=2}change(a);console.log(a.n);','2','The parameter identifies the same object.'],
    ['console.log(\"2\"==2,\"2\"===2,Object.is(0,-0));','true false false','The three equality operations use different rules.'],
    ['let x=0;x&&=3;let y=null;y??=4;console.log(x,y);','0 4','Logical assignments only write when their conditions hold.']
  ],
  5: [
    ['function a(){let x=1;return ()=>x}console.log(a()());','1','The returned function reaches a’s environment.'],
    ['let x=1;function f(){return x}function g(){let x=2;return f()}console.log(g());','1','The caller does not change the lexical parent.'],
    ['function a(){let x=1;return ()=>++x}const f=a();console.log(f(),f());','2 3','The retained binding is updated.'],
    ['function config(prefix){return {label:n=>prefix+n}}console.log(config(\"id:\").label(3));','id:3','The method closes over the configuration.'],
    ['function make(n){return ()=>()=>n}console.log(make(4)()());','4','Lookup crosses the intermediate environment.'],
    ['const obj={x:2};let x=1;console.log(obj.x,x);','2 1','Property lookup and identifier lookup are separate.'],
    ['let x=1;{let x=2;const f=()=>x;console.log(f())}console.log(x);','2\n1','The closure resolves the inner binding.']
  ],
  6: [
    ['const o={n:4,f(){return this.n}};console.log(o.f());','4','The method call uses o as receiver.'],
    ['function f(a){return this.n+a}console.log(f.call({n:2},4));','6','Call supplies the receiver explicitly.'],
    ['const o={n:1,f(){return ()=>this.n}};console.log(o.f().call({n:9}));','1','The arrow retains the original receiver.'],
    ['class Row{constructor(n){this.n=n}label(){return \"#\"+this.n}}console.log(new Row(4).label());','#4','The method reads the constructed instance.'],
    ['const o={n:5,read(){return this.n}};const cb=o.read.bind(o);console.log(cb());','5','Binding preserves the receiver for a callback.'],
    ['function A(){this.n=1;return {n:2}}console.log(new A().n);','2','An object return replaces the constructed receiver.'],
    ['class A{read(){return this}}const f=new A().read;console.log(f()===undefined);','true','A detached class method runs in strict mode.']
  ],
  7: [
    ['const p={x:2};const o=Object.create(p);o.x=3;console.log(o.x,p.x);','3 2','An own property shadows the prototype.'],
    ['const o={n:2,get x(){return this.n}};console.log(o.x);','2','The getter executes with o as receiver.'],
    ['const o={};Object.defineProperty(o,\"x\",{value:1,enumerable:true});console.log(Object.keys(o).join());','x','The descriptor makes x enumerable.'],
    ['class Row{constructor(n){this.n=n}get label(){return \"#\"+this.n}}console.log(new Row(5).label);','#5','The getter formats instance data.'],
    ['const o={user:{name:\"Ada\"}};console.log(o.user?.name??\"guest\");','Ada','Optional access succeeds before the fallback.'],
    ['const o=Object.freeze({child:{n:1}});o.child.n=3;console.log(o.child.n);','3','Freezing the outer object leaves the child mutable.'],
    ['let x=0;x||=2;let y=0;y??=2;console.log(x,y);','2 0','Or assignment and nullish assignment test different conditions.']
  ],
  8: [
    ['console.log(\"a\");setTimeout(()=>console.log(\"c\"),0);console.log(\"b\");','a\nb\nc','The current task finishes before the timer.'],
    ['queueMicrotask(()=>console.log(2));console.log(1);','1\n2','The microtask follows synchronous code.'],
    ['Promise.resolve().then(()=>console.log(1));setTimeout(()=>console.log(2),0);','1\n2','The checkpoint precedes the timer.'],
    ['let value=\"old\";setTimeout(()=>console.log(value),0);value=\"new\";','new','The callback reads the current binding.'],
    ['const id=setTimeout(()=>console.log(\"late\"),0);clearTimeout(id);console.log(\"cancelled\");','cancelled','The pending timer is cancelled.'],
    ['async function f(){console.log(1);await 0;console.log(3)}f();console.log(2);','1\n2\n3','Await suspends only the async function.'],
    ['Promise.resolve().then(()=>{console.log(1);queueMicrotask(()=>console.log(3))});queueMicrotask(()=>console.log(2));','1\n2\n3','The nested microtask joins the queue.']
  ],
  9: [
    ['queueMicrotask(()=>console.log(1));queueMicrotask(()=>console.log(2));','1\n2','Jobs run in enqueue order.'],
    ['Promise.resolve(1).then(x=>console.log(x));console.log(0);','0\n1','The reaction is deferred.'],
    ['Promise.resolve().then(()=>console.log(1)).then(()=>console.log(3));queueMicrotask(()=>console.log(2));','1\n2\n3','The chained reaction is enqueued after the first.'],
    ['let n=0;queueMicrotask(()=>n++);queueMicrotask(()=>console.log(n));','1','The second job sees the first update.'],
    ['async function load(){await 0;console.log(\"ready\")}load();console.log(\"start\");','start\nready','The continuation follows the current task.'],
    ['Promise.resolve().then(()=>console.log(2));queueMicrotask(()=>console.log(1));','2\n1','Both are microtasks in registration order.'],
    ['Promise.resolve().then(()=>{queueMicrotask(()=>console.log(3));console.log(1)});queueMicrotask(()=>console.log(2));','1\n2\n3','New jobs append to the existing queue.']
  ],
  10: [
    ['Promise.resolve(2).then(x=>x*2).then(console.log);','4','The returned value fulfills the next promise.'],
    ['Promise.reject(\"bad\").catch(()=>5).then(console.log);','5','Catch recovers with a value.'],
    ['Promise.resolve(1).then(()=>{throw \"x\"}).catch(console.log);','x','Throw rejects the next promise.'],
    ['Promise.all([Promise.resolve(2),Promise.resolve(3)]).then(x=>console.log(x.join()));','2,3','All preserves input order.'],
    ['Promise.allSettled([1,Promise.reject(\"bad\")]).then(x=>console.log(x[1].reason));','bad','AllSettled retains the rejection reason.'],
    ['Promise.resolve(1).finally(()=>2).then(console.log);','1','A successful finally does not replace the value.'],
    ['Promise.resolve(1).finally(()=>{throw \"x\"}).catch(console.log);','x','A failing finally replaces the outcome.']
  ],
  11: [
    ['async function f(){return 2}f().then(console.log);','2','Async return fulfills the result.'],
    ['async function f(){return await 3}f().then(console.log);','3','Await accepts a plain value.'],
    ['async function f(){try{return await Promise.reject(\"x\")}catch{return \"ok\"}}f().then(console.log);','ok','The local catch handles the awaited rejection.'],
    ['async function f(){return (await Promise.all([2,4])).join()}f().then(console.log);','2,4','Independent results are collected together.'],
    ['const c=new AbortController();c.abort();console.log(c.signal.aborted);','true','The signal records cancellation.'],
    ['async function f(){try{return Promise.reject(\"x\")}catch{return \"ok\"}}f().catch(console.log);','x','Returning without awaiting bypasses the local catch.'],
    ['async function f(){try{await 1;return 2}finally{console.log(\"done\")}}f().then(console.log);','done\n2','Cleanup completes before fulfillment.']
  ],
  12: [
    ['function run(cb){return cb(4)}console.log(run(x=>x+1));','5','The callback receives four.'],
    ['function f(x=2){return x}console.log(f(),f(null));','2 null','Null does not trigger a default.'],
    ['function f(...a){return a.join()}console.log(f(1,2));','1,2','Rest collects arguments.'],
    ['const f=function(x){return x*2};console.log([2,3].map(f).join());','4,6','Map invokes the function for each element.'],
    ['function make(n){return ()=>n++}const cb=make(4);console.log(cb(),cb());','4 5','The callback retains a mutable binding.'],
    ['function f(a,b=a+1){return b}console.log(f(3));','4','The default can refer to an earlier parameter.'],
    ['console.log([1,2].map(parseFloat).join());','1,2','ParseFloat ignores the extra index argument.']
  ],
  13: [
    ['console.log([2,3].map(x=>x*x).join());','4,9','Map transforms each value.'],
    ['console.log([0,1,2].filter(x=>x>0).join());','1,2','Filter retains matching values.'],
    ['console.log([2,3].reduce((a,b)=>a+b,0));','5','Reduce combines values with an initial accumulator.'],
    ['const a=[3,1];const b=a.toReversed();console.log(a.join(),b.join());','3,1 1,3','ToReversed leaves the original unchanged.'],
    ['const pipe=(...fs)=>x=>fs.reduce((v,f)=>f(v),x);console.log(pipe(x=>x+1,x=>x*2)(3));','8','The pipeline applies functions left to right.'],
    ['console.log([1,,3].map(x=>x*2).length);','3','Map preserves the length and skips holes.'],
    ['const a=[1,2];a.splice(0,1);console.log(a.join());','2','Splice mutates the original array.']
  ],
  14: [
    ['const path=[\"span\",\"li\",\"ul\"];console.log(path.find(x=>x===\"li\"));','li','The path model locates the nearest item.'],
    ['const allowed=new Set([\"item\"]);console.log(allowed.has(\"item\"));','true','Membership identifies an allowed target.'],
    ['const path=[\"button\",\"li\",\"ul\"];console.log(path.find(x=>x===\"a\"));','undefined','No matching ancestor exists.'],
    ['const inside=new Set([\"a\",\"b\"]);inside.add(\"c\");console.log(inside.has(\"c\"));','true','New descendants can be handled by an existing listener.'],
    ['const path=[\"span\",\"li\",\"ul\"];const root=path.indexOf(\"ul\");console.log(path.slice(0,root).includes(\"li\"));','true','The model limits matching to the container boundary.'],
    ['const e={target:\"span\",currentTarget:\"ul\"};console.log(e.target!==e.currentTarget);','true','The target can differ from the listener.'],
    ['const path=[\"li\",\"ul\"];console.log(path.find(x=>x===\"ul\"||x===\"li\"));','li','Nearest match wins even when another ancestor matches.']
  ],
  15: [
    ['console.log([\"root\",\"child\"].reverse().join());','child,root','The bubble model traverses outward.'],
    ['const path=[\"root\",\"list\",\"item\"];console.log(path[0],path.at(-1));','root item','Capture starts at the root and reaches the target.'],
    ['const e={stop:true,cancel:false};console.log(e.cancel);','false','Stopping propagation leaves cancellation unchanged.'],
    ['const p=[\"item\",\"list\",\"root\"];console.log(p.slice(0,p.indexOf(\"list\")+1).join());','item,list','Stopping includes the current node.'],
    ['const e={cancelable:true,passive:false};console.log(e.cancelable&&!e.passive);','true','Cancellation is permitted in this model.'],
    ['const e={cancelable:false};console.log(Boolean(e.cancelable));','false','The event cannot cancel its default action.'],
    ['const listeners=[\"first\",\"second\"];console.log(listeners.slice(0,1).join());','first','An immediate stop can prevent later same-node listeners.']
  ],
  16: [
    ['const t=[0,20];console.log(t.at(-1)+50);','70','A trailing debounce waits after the last call.'],
    ['let last=-Infinity;console.log([0,40,120].filter(t=>t-last>=100&&(last=t,true)).join());','0,120','The throttle admits eligible times.'],
    ['const calls=[0,5,9];console.log(calls.at(-1)+10);','19','The final call moves the deadline.'],
    ['function wrap(fn){let last;return x=>last=fn(x)}const f=wrap(x=>x*2);console.log(f(3),f(4));','6 8','A wrapper can retain state.'],
    ['const current=2;console.log([2,1].filter(id=>id===current).join());','2','A request ID prevents stale results being accepted.'],
    ['const c=new AbortController();c.abort();console.log(c.signal.aborted);','true','Cancellation is signaled to cooperating work.'],
    ['const t=[0,100];console.log(t.filter((x,i)=>!i||x-t[i-1]>=100).join());','0,100','A call exactly at the boundary is eligible in this model.']
  ],
  17: [
    ['const a={n:1};const b={...a};b.n=2;console.log(a.n,b.n);','1 2','The outer objects are independent.'],
    ['const a={x:{n:1}};const b={...a};b.x.n=2;console.log(a.x.n);','2','The nested object is shared.'],
    ['const {x,...rest}={x:1,y:2};console.log(rest.y);','2','Object rest excludes the extracted key.'],
    ['const a={x:1,y:2};const b={...a,y:3};console.log(a.y,b.y);','2 3','An immutable outer update preserves the source.'],
    ['const a={s:{n:1}};const b={...a,s:{...a.s,n:2}};console.log(a.s.n,b.s.n);','1 2','Copying the changed path isolates the update.'],
    ['const a={x:null};console.log(a.x??4,a.x||5);','4 5','Both operators choose a fallback for null.'],
    ['const a={n:0};console.log(a.n??3,a.n||3);','0 3','Nullish coalescing preserves zero.']
  ],
  18: [
    ['function f(x){return this.n+x}console.log(f.call({n:2},3));','5','Call supplies the receiver.'],
    ['function f(a,b){return a-b}console.log(f.apply(null,[5,2]));','3','Apply expands the arguments.'],
    ['function f(){return this.n}console.log(f.bind({n:4})());','4','Bind creates a callable with a receiver.'],
    ['function f(a,b){return this.n+a+b}const g=f.bind({n:1},2);console.log(g(3));','6','Bound arguments precede later arguments.'],
    ['const o={n:3,f(){return ()=>this.n}};console.log(o.f().call({n:9}));','3','Arrow this is lexical.'],
    ['function A(n){this.n=n}const B=A.bind({n:0},5);console.log(new B().n);','5','Construction ignores the bound receiver.'],
    ['function f(){return arguments.length}console.log(f.apply(null,{0:1,length:1}));','1','Apply accepts an array-like list.']
  ],
  19: [
    ['const add=a=>b=>a+b;console.log(add(2)(4));','6','The first call captures a.'],
    ['const sub=a=>b=>a-b;console.log(sub(7)(3));','4','The second call supplies b.'],
    ['const f=a=>b=>a*b;const twice=f(2);console.log(twice(3));','6','The partial retains its factor.'],
    ['const f=a=>b=>a+b;const a=f(1),b=f(3);console.log(a(2),b(2));','3 5','Separate partials capture different values.'],
    ['const f=(a,b)=>a+b;const g=f.bind(null,4);console.log(g(2));','6','Bind performs partial application.'],
    ['function f(a,b=1,c){}console.log(f.length);','1','Length stops before the first default.'],
    ['const f=a=>b=>a-b;console.log(f(2)(8));','-6','Swapping arguments changes subtraction.']
  ],
  20: [
    ['const m=new Map([[1,0]]);console.log(m.has(1),m.get(1));','true 0','A zero result is present.'],
    ['const m=new Map();console.log(m.get(1));','undefined','Missing get returns undefined.'],
    ['const m=new Map([[NaN,2]]);console.log(m.get(NaN));','2','NaN matches itself in a Map.'],
    ['const a={n:2};const m=new Map([[a,4]]);a.n=3;console.log(m.get(a));','4','Identity stays stable while contents change.'],
    ['const m=new Map([[\"a\",1],[\"b\",2]]);m.delete(\"a\");console.log(m.size);','1','Deletion invalidates one entry.'],
    ['const m=new Map([[\"x\",undefined]]);console.log(m.has(\"x\"));','true','Has distinguishes a cached undefined.'],
    ['const m=new Map([[{},1]]);console.log(m.has({}));','false','Equal-looking objects have different identities.']
  ],
  21: [
    ['let a={n:1};const b=a;a=null;console.log(b.n);','1','The second binding retains the object.'],
    ['const a={};a.self=a;console.log(a.self===a);','true','A cycle can exist without an external root.'],
    ['const m=new WeakMap(),k={};m.set(k,2);console.log(m.get(k));','2','The same key retrieves its metadata.'],
    ['const a=[{n:1}];const b=a[0];a.pop();console.log(b.n);','1','The local binding still retains the object.'],
    ['function make(){let x={n:1};return {read:()=>x,clear:()=>x=null}}const f=make();f.clear();console.log(f.read());','null','Clearing the captured binding removes that reference.'],
    ['const a={};const b={a};a.b=b;console.log(b.a.b===b);','true','The objects form a cycle.'],
    ['const w=new WeakMap(),k={};w.set(k,1);console.log(w.size);','undefined','WeakMap does not expose a size.']
  ],
  22: [
    ['const s=new Set(),f=()=>1;s.add(f);s.delete(f);console.log(s.size);','0','The same callback is removed.'],
    ['const a=new Uint8Array([1,2]);const b=a.subarray(1);b[0]=3;console.log(a[1]);','3','The subarray shares bytes.'],
    ['const a=new Uint8Array([1,2]);const b=a.slice(1);b[0]=3;console.log(a[1]);','2','Slice copies the bytes.'],
    ['const m=new Map([[\"a\",1],[\"b\",2]]);m.delete(\"a\");console.log(m.size);','1','Removing an entry releases one cache reference.'],
    ['const chunks=[[1,2],[3]];let n=0;for(const c of chunks)n+=c.length;console.log(n);','3','A consumer can process chunks incrementally.'],
    ['const id=setTimeout(()=>console.log(\"late\"),0);clearTimeout(id);console.log(\"closed\");','closed','The owner cancels the timer.'],
    ["const a=new Uint8Array([1,2,3,4]);const v=a.subarray(1,2);console.log(v.buffer.byteLength,v.byteLength);","4 1","A small view retains the larger backing buffer."],
  ],
  23: [
    ['// a.mjs\nexport const n=2;\n// main.mjs\nimport {n} from \"./a.mjs\";console.log(n);','2','A named import selects the named export.'],
    ['// a.mjs\nexport default 3;\n// main.mjs\nimport n from \"./a.mjs\";console.log(n);','3','A default import may use a local name.'],
    ['// a.cjs\nmodule.exports={n:4};\n// main.cjs\nconsole.log(require(\"./a.cjs\").n);','4','Require returns module.exports.'],
    ["// a.mjs\nexport let n=2;export function double(){n*=2}\n// main.mjs\nimport {n,double} from \"./a.mjs\";double();console.log(n);","4","The imported binding observes the update."],
    ['// a.cjs\nexports.n=2;\n// main.cjs\nconst a=require(\"./a.cjs\"),b=require(\"./a.cjs\");console.log(a===b);','true','Node reuses the resolved CommonJS module.'],
    ['// a.cjs\nexports={n:2};\n// main.cjs\nconsole.log(require(\"./a.cjs\").n);','undefined','Reassigning exports does not replace module.exports.'],
    ['// a.mjs\nexport const n=4;\n// main.mjs\nimport * as ns from \"./a.mjs\";console.log(ns.n);','4','The namespace exposes the named export.'],
    ['// a.mjs\nexport default 6;\n// main.mjs\nconst ns=await import(\"./a.mjs\");console.log(ns.default);','6','Dynamic import resolves to the namespace.']
  ],
  24: [
    ['const m=new Map([[\"a\",2]]);console.log(m.get(\"a\"));','2','Get retrieves the stored value.'],
    ["console.log(new Set([\"a\",\"b\",\"a\"]).size);","2","Set removes duplicate values."],
    ['const m=new Map([[NaN,1]]);console.log(m.has(NaN));','true','SameValueZero matches NaN.'],
    ["const m=new Map([[\"a\",1],[\"b\",2]]);m.delete(\"a\");m.set(\"a\",3);console.log([...m.keys()].join());","b,a","Deleting and reinserting appends a key."],
    ["const s=new Set([1,2]);console.log(s.add(2).size);","2","Adding an existing value does not change the size."],
    ['const k={};const w=new WeakMap([[k,3]]);console.log(w.has({}),w.get(k));','false 3','Only the original object identity matches.'],
    ['const m=new Map([[0,\"zero\"]]);console.log(m.get(-0));','zero','Signed zeros are equal for Map keys.'],
    ['const s=new WeakSet();const k={};s.add(k);console.log(s.has(k));','true','WeakSet supports membership for eligible values.']
  ],
  25: [
    ['function* g(){yield 2;yield 3}console.log([...g()].join());','2,3','Spread consumes the generator.'],
    ['const i=[2,4][Symbol.iterator]();console.log(i.next().value);','2','Next advances the iterator.'],
    ['function* g(){yield 1;return 2}const i=g();i.next();console.log(i.next().done);','true','The return completes the generator.'],
    ['const o={*[Symbol.iterator](){yield \"a\";yield \"b\"}};console.log([...o].join());','a,b','A custom iterable can yield a sequence.'],
    ['function* g(){try{yield 1}finally{console.log(\"closed\")}}for(const x of g())break;','closed','Early exit closes the iterator.'],
    ['function* g(){yield 1;return 2}console.log([...g()].join());','1','The return value is excluded from iteration.'],
    ['const a={0:\"x\",length:1};console.log(Array.from(a).join());','x','Array.from accepts an array-like object.']
  ],
  26: [
    ['try{throw Error(\"bad\")}catch(e){console.log(e.message)}','bad','Catch receives the error.'],
    ['try{console.log(1)}finally{console.log(2)}','1\n2','Finally follows the try block.'],
    ["try{JSON.parse(\"[\")}catch(e){console.log(e.name)}","SyntaxError","An incomplete array throws a syntax error."],
    ['function f(){try{return 1}finally{console.log(\"done\")}}console.log(f());','done\n1','Cleanup runs before the return completes.'],
    ['async function f(){try{await Promise.reject(\"x\")}catch(e){return e}}f().then(console.log);','x','Await turns a rejection into a throw at the expression.'],
    ['function f(){try{throw 1}finally{return 2}}console.log(f());','2','The return replaces the pending throw.'],
    ["function load(){try{throw Error(\"read\")}catch(e){throw new Error(\"load\",{cause:e})}}try{load()}catch(e){console.log(e.cause.message)}","read","The wrapper preserves the underlying error."],
  ],
  27: [
    ['\"use strict\";function f(){return this}console.log(f()===undefined);','true','A strict plain call preserves undefined this.'],
    ['\"use strict\";try{x=1}catch(e){console.log(e.name)}','ReferenceError','An unresolved assignment throws.'],
    ['class A{f(){return this}}const f=new A().f;console.log(f()===undefined);','true','Class methods are strict.'],
    ['\"use strict\";const o=Object.freeze({x:1});try{o.x=2}catch(e){console.log(e.name)}','TypeError','A failed write throws in strict code.'],
    ['function f(a){\"use strict\";a=2;return arguments[0]}console.log(f(1));','1','Strict arguments are unmapped.'],
    ['function f(){\"use strict\";return this}console.log(f.call(null)===null);','true','Strict this remains null.'],
    ['\"use strict\";try{delete Object.freeze({x:1}).x}catch(e){console.log(e.name)}','TypeError','Deleting a nonconfigurable property fails.']
  ],
};

export function additionalWorked(index: number): DeepUnit['examples'] {
  const labels = ['Advanced 1', 'Advanced 2', 'Advanced 3', 'Real world 1', 'Real world 2', 'Interview trap 1', 'Interview trap 2'];
  return (rows[index] ?? []).map(([code, output, explanation], i) => [labels[i] ?? 'Interview trap', code, output, explanation]);
}

const introductory: Record<number, Row[]> = {
  17: [
    ['const a={n:1};const b={...a};console.log(a===b);','false','Spread creates a new outer object.'],
    ['const a=[1];const b=[...a,2];console.log(a.join(),b.join());','1 1,2','Array spread creates a new array.'],
    ['const {a:x=3}={};console.log(x);','3','A missing property triggers the binding default.'],
    ['const a={x:{n:1}};const b=structuredClone(a);b.x.n=2;console.log(a.x.n);','1','StructuredClone copies the supported nested graph.']
  ],
  23: [
    ['// a.mjs\nexport const n=1;\n// main.mjs\nimport {n} from \"./a.mjs\";console.log(n);','1','A named import selects n.'],
    ['// a.mjs\nexport default 2;\n// main.mjs\nimport n from \"./a.mjs\";console.log(n);','2','A default import can use a local name.'],
    ['// a.cjs\nmodule.exports=3;\n// main.cjs\nconsole.log(require(\"./a.cjs\"));','3','Require returns the assigned export value.'],
    ['// a.mjs\nexport let n=1;export function inc(){n++}\n// main.mjs\nimport {n,inc} from \"./a.mjs\";inc();console.log(n);','2','The imported binding observes the update.']
  ],
  24: [
    ['const m=new Map();m.set(\"x\",1);console.log(m.get(\"x\"));','1','Set stores the value under x.'],
    ['const s=new Set([2,2,1]);console.log([...s].join());','2,1','Set removes duplicates in insertion order.'],
    ['const m=new Map([[1,\"one\"]]);console.log(m.has(1),m.has(\"1\"));','true false','Numeric and string keys differ.'],
    ['const k={};const w=new WeakMap([[k,2]]);console.log(w.has(k),w.has({}));','true false','Object identity determines the weak lookup.']
  ],
};
export function introductoryWorked(index: number): DeepUnit['examples'] {
  return (introductory[index] ?? []).map(([code, output, explanation], i) => [
    i < 2 ? 'Beginner · ' + (i + 1) : 'Intermediate · ' + (i - 1), code, output, explanation,
  ]);
}
