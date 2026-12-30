import type { TopicSpec } from './types';
import { e, b } from './helpers';

export const lifecycleTopics: TopicSpec[] = [
  {
    index: 20, dependencies: [3, 24, 17], related: [21, 22, 19],
    foundation: [
      'Memoization caches a result for a key so repeated equivalent inputs can avoid recomputation. Correctness depends on the key representing every input that affects the result.',
      'Map uses SameValueZero for keys and object identity for objects. Check has before get because undefined can be a valid cached result. A multi-argument cache needs a defined key strategy.',
      'Unbounded caches retain data. Consider eviction, expiration and invalidation. Caching impure computations or mutable inputs can produce stale results.'
    ], diagram: 'input → key → cache.has?\nhit → return stored result\nmiss → compute → store → return',
    experiments: [
      e('Cache hit', 'const m=new Map([[2,4]]); console.log(m.has(2),m.get(2));', 'true 4', 'The key is present.', 'const m=new Map(); console.log(m.has(2),m.get(2));', 'false undefined', 'The missing key has no value.', 'const m=new Map([[1,undefined]]); console.log(m.has(1),m.get(1));', 'true undefined', 'Presence differs from a defined value.'),
      e('Avoid recomputation', 'let n=0; const m=new Map(); function f(x){if(!m.has(x))m.set(x,++n);return m.get(x)} console.log(f(2),f(2),n);', '1 1 1', 'The second call reuses the result.', 'let n=0; const m=new Map(); function f(x){if(!m.has(x))m.set(x,++n);return m.get(x)} console.log(f(1),f(2),n);', '1 2 2', 'Distinct keys compute separately.', 'const m=new Map(); m.set(\"a\",1);m.delete(\"a\");console.log(m.size);', '0', 'Deletion invalidates an entry.'),
      e('Object keys', 'const a={x:1};const m=new Map([[a,2]]);console.log(m.has(a),m.has({x:1}));', 'true false', 'Object keys compare by identity.', 'const a={x:1};const m=new Map([[a,2]]);a.x=3;console.log(m.get(a));', '2', 'Mutation does not change the key identity.', 'console.log(JSON.stringify({x:1})===JSON.stringify({x:1}));', 'true', 'Serialization can equate some plain values.'),
      e('Falsy results', 'const m=new Map([[0,0]]);console.log(Boolean(m.get(0)),m.has(0));', 'false true', 'A falsy value is still cached.', 'const m=new Map([[1,false]]);console.log(m.has(1));', 'true', 'Has tests presence.', 'const m=new Map([[1,null]]);console.log(m.get(1)??\"fallback\");', 'fallback', 'Nullish coalescing changes null even when present.'),
      e('Expiration model', 'const entry={value:4,expires:100};console.log(90<entry.expires?entry.value:\"miss\");', '4', 'The entry has not expired.', 'const entry={value:4,expires:100};console.log(100<entry.expires?entry.value:\"miss\");', 'miss', 'The boundary is defined as expired.', 'const m=new Map([[\"a\",1]]);m.clear();console.log(m.size);', '0', 'Clear invalidates all entries.'),
      e('Captured cache', 'function make(){const m=new Map();return x=>{if(!m.has(x))m.set(x,x*x);return m.get(x)}} const f=make();console.log(f(3),f(3));', '9 9', 'The closure retains the cache.', 'function make(){const m=new Map();return ()=>m.size} const a=make(),b=make();console.log(a(),b());', '0 0', 'Each factory creates its own cache.', 'const m=new Map([[NaN,1]]);console.log(m.get(NaN));', '1', 'SameValueZero matches NaN.')
    ],
    diagnoses: [
      b('const m=new Map([[1,0]]); if(!m.get(1))console.log(\"miss\");', 'Logs miss', 'The cached result is falsy.', 'Use m.has(1).'),
      b('const m=new Map([[{x:1},2]]); console.log(m.get({x:1}));', 'undefined', 'Distinct objects have different identities.', 'Use a stable key or reuse the same object.'),
      b('const m=new Map(); function f(x,y){if(!m.has(x))m.set(x,x+y);return m.get(x)} f(1,2);console.log(f(1,5));', '3 instead of 6', 'The key omits y.', 'Include all relevant arguments in the key.'),
      b('const a={n:2};const m=new Map([[a,4]]);a.n=3;console.log(m.get(a));', '4', 'A mutation leaves a stale cached result.', 'Invalidate on mutation or use immutable inputs.'),
      b('const m=new Map();for(let i=0;i<100;i++)m.set(i,i*i);', 'Cache grows', 'There is no eviction policy.', 'Bound the cache or expire entries when appropriate.')
    ],
    questions: [
      ['What makes memoization correct?', 'Equivalent keys must imply equivalent results.'],
      ['Why use Map.has?', 'Undefined and other falsy values can be valid results.'],
      ['What is invalidation?', 'Removing or updating entries that are no longer valid.'],
      ['What is TTL?', 'The time an entry remains valid before expiration.'],
      ['What tradeoff does caching introduce?', 'Memory and invalidation complexity in exchange for less computation.']
    ]
  },
  {
    index: 21, dependencies: [17, 3, 24], related: [22, 20, 0],
    foundation: [
      'Garbage collection reclaims memory that is no longer reachable from runtime roots. Objects can reference one another in cycles and still become collectible when the cycle is unreachable.',
      'A reference assignment copies an object value, so multiple bindings may identify the same object. Setting one binding to null does not remove other references.',
      'Collection algorithms and timing are engine details. WeakMap keys do not keep objects alive solely through the weak association. Do not depend on collection or finalization happening at a particular time.',
      'WeakRef allows a weakly held target to be observed through deref, which may return undefined after collection. FinalizationRegistry callbacks are nondeterministic. Neither API should be used for correctness-critical cleanup; explicit ownership and disposal remain necessary.'
    ], diagram: 'root → object A → object B\nremove last root path → A ↔ B may be collected\nanother root → B keeps the cycle reachable',
    experiments: [
      e('Aliases', 'let a={n:1};const b=a;a=null;console.log(b.n);', '1', 'b still identifies the object.', 'let a={n:1};const b=a;b.n=2;console.log(a.n);', '2', 'Both bindings identify the same object.', 'let a={n:1};const b=a;a={n:3};console.log(b.n);', '1', 'Reassignment does not change b.'),
      e('Array retention', 'let x={n:1};const list=[x];x=null;console.log(list[0].n);', '1', 'The array retains the object.', 'const list=[{n:2}];const x=list.pop();console.log(x.n,list.length);', '2 0', 'The returned binding retains the removed object.', 'const list=[{n:1}];const x=list[0];console.log(x===list[0]);', 'true', 'Reading an element does not clone it.'),
      e('Closure retention', 'function make(){const x={n:4};return ()=>x.n} console.log(make()());', '4', 'The closure can access x.', 'function make(){let x={n:1};return {read:()=>x.n,clear:()=>x=null}} const f=make();f.clear();console.log(f.read===undefined);', 'false', 'Clearing the binding does not remove the method.', 'function make(){const x=[1,2];return ()=>x.length} console.log(make()());', '2', 'The returned closure retains access to the array.'),
      e('Strong collections', 'const key={};const m=new Map([[key,1]]);console.log(m.has(key),m.size);', 'true 1', 'Map retains keys and values.', 'const m=new Map();m.set({},2);console.log(m.size);', '1', 'The map retains the inserted key.', 'const s=new Set([{}]);s.clear();console.log(s.size);', '0', 'Clear removes strong entries.'),
      e('Weak associations', 'const key={};const m=new WeakMap([[key,3]]);console.log(m.get(key));', '3', 'A reachable key can retrieve its metadata.', 'const key={};const m=new WeakMap([[key,3]]);console.log(m.has({}));', 'false', 'A different object is a different key.', 'console.log(typeof new WeakMap().keys);', 'undefined', 'WeakMap does not expose key enumeration.'),
      e('Cycles', 'const a={};a.self=a;console.log(a.self===a);', 'true', 'The object references itself.', 'const a={},b={};a.next=b;b.next=a;console.log(a.next.next===a);', 'true', 'The two objects form a cycle.', 'let a={};a.self=a;a=null;console.log(a);', 'null', 'The binding is cleared. Collection timing remains unobservable.'),
      e('Weak references', 'const target={id:1};const ref=new WeakRef(target);console.log(ref.deref()===target);', 'true', 'The strong target binding keeps the object alive during this check.', 'const registry=new FinalizationRegistry(()=>{});console.log(typeof registry.register);', 'function', 'FinalizationRegistry exposes registration but does not guarantee when a callback runs.', 'const target={};const ref=new WeakRef(target);console.log(ref.deref()===target);', 'true', 'The target remains strongly reachable.')
    ],
    diagnoses: [
      b('let a={};const b=a;a=null;console.log(b===null);', 'false', 'The second reference remains.', 'Release references when their owners no longer need them.'),
      b('const m=new Map();m.set({},1);console.log(m.size);', '1', 'Map retains its keys strongly.', 'Delete unused entries or use WeakMap for suitable object keys.'),
      b('const a={};a.self=a;console.log(a.self===a);', 'true', 'A cycle alone does not imply a leak.', 'Check whether a root still reaches the cycle.'),
      b('let n=0;const id=setInterval(()=>n++,1000);', 'Timer remains active', 'The host retains the scheduled callback.', 'Clear the interval when its owner is disposed.'),
      b('const m=new WeakMap();console.log(m.size);', 'undefined', 'WeakMap has no size property.', 'Use Map when enumeration or size is required.')
    ],
    questions: [
      ['What is reachability?', 'A path from a runtime root to an object.'],
      ['Can cycles be collected?', 'Yes, if no root can reach the cycle.'],
      ['Does null force collection?', 'No. Other references may remain and timing is engine controlled.'],
      ['How does WeakMap differ from Map?', 'Its eligible keys are held weakly and cannot be enumerated.'],
      ['What is a memory leak?', 'Unintended retention of data beyond its useful lifetime.']
    ]
  },
  {
    index: 22, dependencies: [3, 21, 20], related: [8, 14, 16, 11],
    foundation: [
      'Memory management includes controlling ownership and lifetime of listeners, timers, caches and resources. A long-lived owner can retain otherwise unused objects through callbacks.',
      'In a browser or React application, remove listeners and cancel timers when the component or feature is disposed. In Node.js, close streams and other resources according to their APIs.',
      'Streams process data in chunks. Backpressure coordinates producers and consumers to avoid unbounded buffering. Node Buffer stores bytes and slice can share underlying memory, so a small view may retain a larger allocation.'
    ], diagram: 'owner → listener / timer / cache → captured data\ncleanup → remove listener, clear timer, release cache\nstream producer → bounded buffer → consumer',
    experiments: [
      e('Listener identity model', 'const f=()=>1;const s=new Set([f]);s.delete(f);console.log(s.size);', '0', 'The same function reference removes the listener.', 'const s=new Set();s.add(()=>1);s.delete(()=>1);console.log(s.size);', '1', 'A new function has a different identity.', 'const f=()=>1;console.log(f===f);', 'true', 'Stable identity enables cleanup.'),
      e('Timer cleanup', 'let n=0;const id=setTimeout(()=>n++,0);clearTimeout(id);console.log(n);', '0', 'Cancellation happens before the callback can run.', 'const ids=new Set([1,2]);ids.delete(1);console.log(ids.size);', '1', 'The model removes one owned resource.', 'const id=setInterval(()=>{},1000);clearInterval(id);console.log(\"closed\");', 'closed', 'The interval is explicitly cleared.'),
      e('Bounded cache', 'const m=new Map([[\"a\",1],[\"b\",2]]);m.delete(\"a\");console.log([...m.keys()].join());', 'b', 'Deleting an entry releases the cache’s reference.', 'const m=new Map([[1,2]]);m.clear();console.log(m.size);', '0', 'Clear removes all entries.', 'const m=new Map([[\"a\",1],[\"b\",2]]);m.set(\"a\",3);console.log([...m.keys()].join());', 'a,b', 'Updating a key does not change insertion order.'),
      e('Byte views', 'const a=new Uint8Array([1,2,3]);const b=a.subarray(1);b[0]=9;console.log(a[1]);', '9', 'Subarray shares the backing buffer.', 'const a=new Uint8Array([1,2]);const b=a.slice();b[0]=9;console.log(a[0]);', '1', 'Typed array slice copies values.', 'const a=new Uint8Array([1,2,3]);console.log(a.subarray(1).byteLength);', '2', 'The view covers two bytes.'),
      e('Chunk processing', 'const chunks=[[1,2],[3]];console.log(chunks.reduce((n,c)=>n+c.length,0));', '3', 'The consumer counts each chunk.', 'const chunks=[\"ab\",\"c\"];console.log(chunks.map(x=>x.length).join());', '2,1', 'Chunk boundaries need not be equal.', 'const chunks=[[1],[2,3]];console.log(chunks.flat().join());', '1,2,3', 'Flattening works here but buffers all data.'),
      e('Ownership paths', 'const a={data:[1]};const b={...a};console.log(a.data===b.data);', 'true', 'A shallow copy shares the nested array.', 'const a={data:[1]};const b={data:[...a.data]};console.log(a.data===b.data);', 'false', 'Copying the path gives the new owner its own array.', 'let a={};const b=[a];a=null;console.log(b.length);', '1', 'The array still owns a reference.')
    ],
    diagnoses: [
      b('const s=new Set();s.add(()=>1);s.delete(()=>1);', 'Listener remains', 'Cleanup uses a different function.', 'Store and remove the original listener.'),
      b('setInterval(()=>{},1000);', 'Timer remains active', 'The owner cannot cancel without the ID.', 'Retain the timer ID and clear it on disposal.'),
      b('const cache=new Map();function save(k,v){cache.set(k,v)}', 'Unbounded growth possible', 'Entries never expire or leave.', 'Define a size bound or invalidation policy.'),
      b('const a=new Uint8Array(1000);const small=a.subarray(0,1);', 'Large buffer retained', 'The small view shares the backing buffer.', 'Copy the small slice if it must outlive the buffer.'),
      b('const chunks=[];function receive(c){chunks.push(c)}', 'Memory may grow', 'The consumer retains every chunk.', 'Process incrementally and honor backpressure.')
    ],
    questions: [
      ['What is resource ownership?', 'Responsibility for a resource’s lifetime and cleanup.'],
      ['Why keep a listener reference?', 'Removal requires the same callback identity.'],
      ['What is backpressure?', 'A mechanism to slow a producer when the consumer cannot keep up.'],
      ['How can a small view retain memory?', 'It can reference a larger backing buffer.'],
      ['What should cleanup include?', 'Owned listeners, timers, streams and pending work as appropriate.']
    ]
  }
];
