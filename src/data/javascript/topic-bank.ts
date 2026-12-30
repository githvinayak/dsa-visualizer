import { jsTopics } from './topics';

type BankRow = [
  code: string, output: string, reason: string, bug: string, correction: string,
  comparison: string, distinction: string, implementation: string, approach: string,
  scenario: string, application: string, misconception: string,
];

const rows: BankRow[] = [
  ['function f(x){return x+1;} console.log(f(2));','3','The call creates a context with x=2.','function f(){return x;} f();','Declare x locally or pass it as a parameter.','How do context and environment differ?','A context tracks evaluation state. An environment stores bindings.','Write a function that returns its argument plus one.','Bind the argument on each call and return the sum.','How do request handlers keep local variables separate?','Each invocation has its own local bindings.','An execution context is just the source-code block.'],
  ['function a(){return b();} function b(){return 2;} console.log(a());','2','b returns to a, which returns to the caller.','function f(){return f();} f();','Add a reachable base case or use iteration.','How do stack frames differ from queued tasks?','Frames represent active calls. Tasks wait for host scheduling.','Write iterative factorial.','Accumulate products in a loop.','Why can deep tree traversal fail?','Recursive calls consume stack frames; an explicit stack avoids deep call nesting.','The call stack stores all future timer callbacks.'],
  ['console.log(x); var x=3;','undefined','The var binding is initialized before its assignment.','console.log(x); let x=3;','Initialize x before reading it.','How do var and let initialization differ?','Var starts as undefined; let is uninitialized until its declaration.','Write a safe default initializer.','Test for undefined before selecting the default.','Why can a configuration read throw early?','A lexical binding may still be in its temporal dead zone.','Hoisting moves every assignment to the top.'],
  ['function f(){let n=0;return ()=>++n;} const g=f(); console.log(g(),g());','1 2','The returned function shares its captured n across calls.','const fs=[]; for(var i=0;i<3;i++) fs.push(()=>i); console.log(fs[0]());','Use let for per-iteration bindings.','How do closure instances differ?','Separate factory calls create separate lexical environments.','Implement makeCounter(start).','Return a function that updates a captured binding.','How can a handler remember a selected ID?','Capture the ID in the factory environment and read it in the handler.','A closure is a frozen copy of every variable.'],
  ['let x=1; {let x=2;} console.log(x);','1','The block binding shadows the outer binding only inside the block.','if(true){let x=3;} console.log(x);','Use a binding in an enclosing scope or return the value.','How does block scope differ from function scope?','Let and const respect blocks; var belongs to the function or global environment.','Write a function with an isolated temporary binding.','Declare the temporary inside a block and return the result.','Why do loop handlers often use let?','Each iteration gets a distinct lexical binding.','Every declaration has function scope.'],
  ['const x=1; function f(){return x;} function g(){const x=2;return f();} console.log(g());','1','f resolves x where it was defined.','function f(){return secret;} function g(){const secret=2;return f();} g();','Pass secret into f or define f within the intended scope.','How do lexical and dynamic scope differ?','JavaScript lexical lookup follows definition nesting. Dynamic scope would follow callers.','Implement a nested function reading an outer value.','Return an inner function that captures the outer parameter.','Why does a helper ignore a caller-local setting?','Identifier lookup follows the helper’s lexical environment.','JavaScript resolves variables through the caller’s locals.'],
  ['const o={x:4,f(){return this.x;}}; console.log(o.f());','4','The method call uses o as the receiver.','const o={x:4,f(){return this.x;}}; const f=o.f; f();','Call f with the receiver using f.call(o) or bind it.','How do arrow and ordinary functions bind this?','Arrows capture lexical this; ordinary functions use the call form.','Implement a bound method wrapper.','Return a function invoking the method with the intended receiver.','Why can an extracted UI handler lose its receiver?','The callback is invoked without the original object receiver.','This always refers to the object where a function was written.'],
  ['const p={x:2}; const o=Object.create(p); console.log(o.x);','2','Lookup falls through to the prototype.','const p={items:[]}; const a=Object.create(p),b=Object.create(p); a.items.push(1);','Give each instance its own items array.','How does a prototype chain differ from a scope chain?','Property lookup follows object prototypes. Identifier lookup follows environments.','Implement an object inheriting a greet method.','Create an object with the desired prototype and add own fields.','Where should mutable per-instance state live?','Initialize it on each instance to avoid sharing prototype objects.','A prototype is a lexical environment.'],
  ['console.log("A"); Promise.resolve().then(()=>console.log("B")); console.log("C");','A C B','Synchronous logs finish before the promise reaction.','let x; Promise.resolve(3).then(v=>x=v); console.log(x);','Await the promise or use x inside the reaction.','How do synchronous execution and scheduled work differ?','Synchronous calls run on the stack. Promise reactions are queued for a checkpoint.','Write an async function returning a loaded value.','Await the promise and return the value.','Why can a timer fire late?','The current task and queued work must finish first.','A zero-delay timer interrupts the current function.'],
  ['queueMicrotask(()=>console.log("M")); setTimeout(()=>console.log("T"),0); console.log("S");','S M T','The script ends, microtasks drain, then the timer task runs.','let x=0; queueMicrotask(()=>x=1); console.log(x);','Read x after the microtask or await a suitable promise.','How do a task and microtask differ?','A microtask runs at a checkpoint. A task is selected by the host event loop.','Schedule a microtask after a synchronous log.','Use queueMicrotask with a callback.','Why can repeated microtasks delay rendering?','A checkpoint drains queued microtasks before the next task or rendering opportunity.','Microtasks and timers use one FIFO queue.'],
  ['Promise.resolve(2).then(x=>x+1).then(console.log);','3','The first reaction fulfills the next promise with 3.','Promise.resolve(1).then(()=>{throw Error("x");}).then(()=>console.log("ok"));','Add a catch for the rejected chain.','How do fulfillment and settlement differ?','Settlement includes both fulfillment and rejection.','Implement a promise chain transforming a number.','Return each transformed value from then.','How should a request failure reach a caller?','Return or await the promise so rejection propagates.','A settled promise is always fulfilled.'],
  ['async function f(){return 2;} f().then(console.log);','2','An async return fulfills the returned promise.','try { Promise.reject(Error("x")); } catch(e) { console.log("caught"); }','Await the rejection in an async try block or attach catch.','How do await and then relate?','Await suspends the async function and resumes via promise reactions.','Write an async function that handles a rejection.','Await inside try and handle the error in catch.','How can independent requests start together?','Create both promises before awaiting Promise.all.','Await blocks the JavaScript thread.'],
  ['[1,2].forEach(x=>console.log(x));','1 2','forEach invokes its callback synchronously for each element.','const a=[1,2]; const b=a.forEach(x=>x*2); console.log(b);','Use map to collect transformed values.','How do synchronous and asynchronous callbacks differ?','The invoking API determines when the callback runs.','Write a function accepting a callback for each value.','Loop through the values and invoke the callback.','Why does an async forEach not wait for all work?','forEach ignores callback return promises. Use an awaited loop or Promise.all.','Every callback runs asynchronously.'],
  ['const f=fn=>fn(3); console.log(f(x=>x*2));','6','f invokes its function argument with 3.','const xs=[1,2]; const ys=xs.map(x=>{x*2;}); console.log(ys[0]);','Return the expression from the callback.','How do map and forEach differ?','Map returns an array of callback results; forEach returns undefined.','Implement a function that applies a transform twice.','Accept a function and call it twice on the input.','How can a reusable filter accept a predicate?','Invoke the predicate for each item and collect matching items.','Higher-order means asynchronous.'],
  ['const target={tag:"li"}; console.log(target.tag==="li");','true','The condition selects the matching target.','// Parent click handler\nfunction onClick(e){if(e.currentTarget.matches("li")) select(e.currentTarget);}','Inspect the target or its closest matching ancestor and verify containment.','How do target and currentTarget differ?','Target identifies the originating or retargeted node. CurrentTarget is the listener node.','Write a delegated list click handler.','Find the nearest list item from the target and ensure it belongs to the list.','Why does delegation support new list items?','The listener is attached to the ancestor on the propagation path.','Delegation automatically handles every non-bubbling event.'],
  ['const e={defaultPrevented:false}; console.log(e.defaultPrevented);','false','No default action has been canceled in this modeled event.','// Click listener\nfunction onClick(e){e.stopPropagation();} // expects link navigation to stop','Use preventDefault when the event is cancelable.','How do capture and bubble differ?','Capture travels toward the target. Bubbling travels back through ancestors.','Register a capturing listener and a bubbling listener.','Use addEventListener with capture true for the first listener.','How can a modal prevent a parent click handler?','Stop propagation at the appropriate node when that behavior is intended.','Stopping propagation always cancels the default action.'],
  ['const delay=100; console.log(40+delay);','140','A trailing call scheduled at 40 ms with a 100 ms delay is due at 140 ms.','function debounce(fn,ms){return (...a)=>setTimeout(()=>fn(...a),ms);}','Keep the timer ID and clear it before scheduling another.','How do debounce and throttle differ?','Debounce waits for quiet. Throttle limits invocation frequency.','Implement a trailing debounce.','Store the timer in a closure and clear it on each call.','Which policy suits a search input?','Debounce reduces requests until typing pauses.','Debounce runs once per fixed interval during continuous input.'],
  ['const a={n:{x:1}}; const b={...a}; b.n.x=2; console.log(a.n.x);','2','The nested object is shared by the shallow copy.','const a={n:{x:1}}; const b={...a}; b.n.x=2;','Copy n before changing x.','How do shallow and deep copies differ?','A shallow copy shares nested references. A deep copy duplicates supported graph nodes.','Implement a clone for plain objects and arrays.','Track visited objects to preserve cycles and sharing.','How do you update nested state?','Copy each changed path and retain unchanged branches.','Object spread recursively clones all values.'],
  ['function f(x){return this.n+x;} console.log(f.call({n:2},3));','5','call supplies the receiver and argument.','function f(){return this.n;} const g=f.bind({n:3}); g.call({n:4});','A bound function keeps its bound receiver when called normally.','How do call and apply differ?','Call accepts individual arguments. Apply accepts an array-like argument list.','Implement a function invoking a method with a chosen receiver.','Use method.call(receiver, ...args).','How can a callback retain a method receiver?','Bind the method before passing it.','Bind immediately invokes the original function.'],
  ['const add=a=>b=>a+b; console.log(add(2)(3));','5','The first call captures a; the second supplies b.','const add=a=>b=>a+b; console.log(add(2,3));','Call add(2)(3), or define a different partial application API.','How do currying and partial application differ?','Currying transforms arity into chained functions. Partial application fixes some arguments.','Implement curry for a two-argument function.','Return a function that captures the first argument and waits for the second.','How can a formatter be specialized by locale?','Partially apply the locale and return a formatter.','Currying means calling any function twice.'],
  ['const m=new Map([["a",2]]); console.log(m.get("a"));','2','The stored key retrieves 2.','const m=new Map(); function f(x){if(!m.get(x)) m.set(x,x*2);return m.get(x);}','Use has to distinguish missing entries from falsy results.','How does memoization differ from ordinary computation?','Memoization reuses a stored result for an equivalent key.','Implement memoization for one argument.','Use Map.has and Map.get before computing a result.','When can cached results become stale?','Mutable inputs or changing external state can invalidate the key assumptions.','A cache automatically knows when data changes.'],
  ['let a={}; let b=a; a=null; console.log(typeof b);','object','b still refers to the object.','let a={}; const list=[a]; a=null; // expects immediate collection','Remove all reachable references when no longer needed; collection timing is up to the engine.','How do reachability and collection differ?','Reachability determines eligibility. The engine chooses when to collect.','Write a cache with an explicit clear method.','Store entries in a Map and clear it when requested.','Can an unreachable cycle be collected?','Yes, reachability from roots matters rather than reference counts alone.','Garbage collection runs immediately when a variable is null.'],
  ['const cache=new Map(); cache.set("x",1); cache.clear(); console.log(cache.size);','0','clear removes all entries.','setInterval(refresh,1000); // component unmounts without cleanup','Store the interval ID and clear it when the owner is disposed.','How do memory management and collection differ?','Management includes lifetimes and cleanup. Collection reclaims unreachable objects.','Implement a disposable timer wrapper.','Retain the timer ID and expose a stop method.','Why can a listener retain component data?','A live target retains the listener, which may capture data.','The garbage collector removes unused listeners automatically.'],
  ['// a.cjs\nmodule.exports={n:2};\n// main.cjs\nconsole.log(require("./a.cjs").n);','2','require returns the exported object.','// a.cjs\nexports={n:2};','Assign module.exports or mutate the original exports object.','How do named and default exports differ?','Named imports select a named binding. A default import selects the default export.','Write a module exporting a sum function.','Export the function and import it by name in a second module.','How can a feature be loaded on demand?','Use import() and await its module namespace.','ES module imports are always copied snapshots.'],
  ['console.log(new Set([NaN,NaN,0,-0]).size);','2','SameValueZero treats NaN values and signed zeros as equal.','const m=new Map(); m.set({},1); console.log(m.get({}));','Reuse the same object key or use a stable primitive key.','How do Map and WeakMap differ?','Map is enumerable and holds keys strongly. WeakMap has eligible weak keys and no enumeration.','Implement a word frequency Map.','Read the prior count and increment it for each word.','When is WeakMap useful for DOM metadata?','It associates metadata with nodes without keeping keys alive solely through the map.','Set compares objects by their contents.'],
  ['function* g(){yield 1;yield 2;} const i=g(); console.log(i.next().value,i.next().value);','1 2','Each next resumes the generator until yield.','const i=[1,2][Symbol.iterator](); console.log(i.value);','Read the result of i.next() instead.','How does an iterable differ from an iterator?','An iterable provides Symbol.iterator. An iterator provides next.','Write a generator yielding a numeric range.','Use yield in a loop bounded by the inputs.','How can a generator produce values lazily?','Execution suspends at yield until the next request.','Every iterator is an array.'],
  ['try {throw Error("x");} catch(e){console.log(e.message);} finally {console.log("done");}','x done','Catch handles the throw and finally runs afterward.','try { Promise.reject(Error("x")); } catch(e){ console.log("caught"); }','Await the promise within an async try or attach catch.','How do a thrown error and rejection differ?','A throw interrupts synchronous control flow. A rejection is a promise settlement.','Write a function validating a numeric input.','Throw a TypeError for invalid input and return valid values.','How should cleanup run on failure?','Use finally for cleanup and preserve the original error when appropriate.','A synchronous catch handles all later promise rejections.'],
  ['"use strict"; function f(){return this;} console.log(f()===undefined);','true','A plain strict function call has undefined this.','"use strict"; accidental=3;','Declare the variable with let or const.','How do strict and non-strict calls differ?','A plain strict call preserves undefined this; non-strict calls may substitute the global object.','Write a strict function with a local binding.','Use a module or strict directive and declare variables explicitly.','Why do modules catch accidental assignments?','ES modules are strict by default.','Strict mode changes every JavaScript value into an immutable value.'],
];

/**
 * Questions are selected by assessment value, not a fixed per-topic quota.
 * Every topic keeps prediction, debugging, explanation and transfer questions.
 * Implementation prompts are omitted where a synthetic implementation would
 * test a model of the runtime rather than JavaScript itself.
 */
const implementationIsMeaningful = new Set([
  3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 23, 24, 25, 26, 27,
]);

export const topicBank = rows.map(([
  code, output, reason, bug, correction, comparison, distinction,
  implementation, approach, scenario, application, misconception,
], i) => {
  const topic = jsTopics[i];
  const questions = [
    {
      type: 'Predict output',
      level: 'Intermediate',
      prompt: code,
      expected: output,
      model: `${output} · ${reason}`,
    },
    {
      type: 'Find the bug',
      level: 'Intermediate',
      prompt: bug,
      model: correction,
    },
    {
      type: 'Explain concept',
      level: 'Beginner',
      prompt: topic.question,
      model: topic.explanation,
    },
    {
      type: 'Explain mechanism',
      level: 'Advanced',
      prompt: `Trace this mechanism step by step. ${topic.flow}`,
      model: topic.explanation,
    },
    ...(implementationIsMeaningful.has(i) ? [{
      type: 'Write implementation',
      level: 'Advanced',
      prompt: implementation,
      model: approach,
    }] : []),
    {
      type: 'Compare concepts',
      level: 'Tricky',
      prompt: comparison,
      model: distinction,
    },
    {
      type: 'Real-world scenario',
      level: 'Tricky',
      prompt: scenario,
      model: application,
    },
  ];
  return { topic: topic.title, questions };
});
