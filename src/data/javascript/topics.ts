export interface JsTopic {
  title: string;
  explanation: string;
  flow: string;
  example: string;
  term: string;
  question: string;
  priority: 1 | 2 | 3;
  interviewFocus: string;
}

const rows: [string, string, string, string, string, string][] = [
  ['Execution Context', 'Each evaluation of a script or function runs with a context containing bindings and a reference to its lexical environment.', 'Enter function → create bindings → evaluate body → return', 'function add(a, b) { return a + b; }\nadd(2, 3);', 'Execution context — the runtime state used to evaluate code.', 'How does a function execution context differ from lexical scope?'],
  ['Call Stack', 'Function calls push execution contexts onto the stack. Returning removes the current frame.', 'global → outer → inner → return → outer → global', 'function inner() { return 1; }\nfunction outer() { return inner(); }\nouter();', 'Stack frame — a record of an active call.', 'Why can deep recursion exhaust the stack?'],
  ['Hoisting', 'Declarations are processed before their statements execute. Function declarations are initialized early, while lexical bindings remain uninitialized until their declaration.', 'Create bindings → initialize when permitted → execute statements', 'console.log(value);\nvar value = 3;', 'Temporal dead zone — the period before a lexical binding is initialized.', 'Why does accessing let before its declaration throw?'],
  ['Closures', 'A function retains access to its lexical environment even after the outer call returns.', 'outer binding ← returned function → later access', 'function counter() { let n = 0; return () => ++n; }\nconst next = counter(); next();', 'Closure — a function together with access to its lexical environment.', 'Why do two counters created separately keep different values?'],
  ['Scope', 'Identifier lookup follows lexical nesting. let and const are block scoped, while var is function scoped.', 'Block → function → outer environment', 'let x = 1;\n{ let x = 2; console.log(x); }', 'Shadowing — an inner binding hides an outer binding of the same name.', 'How does var behave inside an if block?'],
  ['Lexical Environment', 'An environment holds bindings and a link to its outer environment. Functions resolve names using where they were defined.', 'Local environment → outer environment → global', 'const x = 1;\nfunction read() { return x; }\nfunction run() { const x = 2; return read(); }\nrun();', 'Environment record — the structure holding bindings for a scope.', 'Why does the caller’s local variable not change lexical lookup?'],
  ['this Keyword', 'For ordinary functions, this depends on the call form. Arrow functions capture this from their surrounding context.', 'Call form → this binding → property lookup', 'const user = { name: "Ada", get() { return this.name; } };\nuser.get();', 'Receiver — the object used as this in a method call.', 'What happens when you extract a method and call it alone?'],
  ['Prototypes and Inheritance', 'Property lookup can delegate to an object’s prototype. Classes provide syntax over prototype-based inheritance.', 'Instance → prototype → Object.prototype → null', 'const base = { greet() { return "hi"; } };\nconst child = Object.create(base);\nchild.greet();', 'Prototype chain — linked objects consulted during property lookup.', 'How does the prototype chain differ from the scope chain?'],
  ['Event Loop', 'Synchronous code runs on the stack. The host schedules tasks and drains microtasks at checkpoints between tasks.', 'Stack → microtask checkpoint → next task', 'console.log("A");\nsetTimeout(() => console.log("C"), 0);\nPromise.resolve().then(() => console.log("B"));', 'Task — a unit of work scheduled by the host.', 'Why is a zero-delay timer not immediate?'],
  ['Microtasks and Macrotasks', 'Promise reactions run as microtasks. Timers schedule tasks, and microtasks are drained before the next task in the usual browser loop.', 'Current task → all queued microtasks → next task', 'Promise.resolve().then(() => console.log(1));\nqueueMicrotask(() => console.log(2));', 'Microtask checkpoint — a point where queued microtasks are drained.', 'Can a microtask schedule another microtask?'],
  ['Promises', 'A promise represents eventual settlement. then returns a new promise that adopts the handler result or rejection.', 'Pending → fulfilled or rejected → reaction', 'Promise.resolve(2).then(x => x * 3).then(console.log);', 'Settlement — fulfillment or rejection of a promise.', 'How does returning a promise differ from returning a plain value?'],
  ['Async/Await', 'An async function returns a promise. Await suspends that function until the awaited value settles and schedules its continuation.', 'Call → await → suspend → resume or throw', 'async function load() { const n = await Promise.resolve(4); return n + 1; }', 'Continuation — the work resumed after an await.', 'How can independent awaits be run concurrently?'],
  ['Callback Functions', 'A callback is a function passed to another operation for invocation. Callbacks can run synchronously or later.', 'Pass function → operation invokes callback → result', '[1, 2].forEach(n => console.log(n));', 'Callback — a function supplied for another operation to invoke.', 'Are array map callbacks asynchronous?'],
  ['Higher-Order Functions', 'A higher-order function accepts a function, returns one, or both. It enables reusable behavior.', 'Function input → higher-order operation → function or value', 'const double = x => x * 2;\n[1, 2].map(double);', 'Higher-order function — a function that takes or returns functions.', 'How does map differ from forEach?'],
  ['Event Delegation', 'A parent listener can handle events from descendants by inspecting the event target as the event bubbles.', 'Child target → ancestor listener → match target', 'document.querySelector("ul").addEventListener("click", e => {\n  const item = e.target.closest("li");\n});', 'Event target — the node where the event originated, subject to retargeting.', 'Why does delegation work for dynamically added children?'],
  ['Event Bubbling and Capturing', 'DOM events travel through capture, target and, when supported, bubble phases. Listener options select the phase.', 'Window → ancestors → target → ancestors', 'element.addEventListener("click", handler, { capture: true });', 'Propagation — movement of an event through the DOM path.', 'How do stopPropagation and preventDefault differ?'],
  ['Debouncing and Throttling', 'Debouncing delays work until activity settles. Throttling limits how frequently work runs during activity.', 'Events → timer or interval → selected executions', 'let timer;\nfunction onInput() { clearTimeout(timer); timer = setTimeout(save, 250); }', 'Trailing invocation — execution after the most recent event or interval.', 'Which strategy fits a search box and which fits scroll updates?'],
  ['Shallow vs Deep Copy', 'A shallow copy creates a new outer container while sharing nested objects. A deep copy duplicates supported nested data.', 'New outer object → shared child or copied child', 'const a = { nested: { n: 1 } };\nconst b = { ...a };\nb.nested.n = 2;', 'Reference — a value that identifies an object.', 'Why does spreading an object not isolate nested mutations?'],
  ['Call, Apply and Bind', 'call and apply invoke a function with an explicit receiver. bind creates a new function with a bound receiver and optional leading arguments.', 'Function → set receiver → invoke or create bound function', 'function label(prefix) { return prefix + this.name; }\nlabel.call({ name: "Ada" }, "Hi ");', 'Bound function — a callable with a stored receiver and arguments.', 'How do call and apply differ in their arguments?'],
  ['Currying', 'Currying transforms a function of multiple arguments into a sequence of single-argument functions.', 'a → function waiting for b → result', 'const add = a => b => a + b;\nadd(2)(3);', 'Partial application — fixing some arguments to produce a new function.', 'How is currying different from partial application?'],
  ['Memoization', 'Memoization caches results for repeated inputs. It works best with stable inputs and predictable computations.', 'Arguments → cache lookup → hit or compute and store', 'const cache = new Map();\nfunction square(n) { if (!cache.has(n)) cache.set(n, n*n); return cache.get(n); }', 'Cache key — a representation used to identify a cached result.', 'Why can object mutation invalidate a memoized result?'],
  ['Garbage Collection', 'The engine can reclaim objects that are no longer reachable from roots. Collection timing is controlled by the runtime.', 'Roots → reachable objects → unreachable objects eligible for collection', 'let item = { value: 1 };\nitem = null;', 'Reachability — the ability to find an object through references from roots.', 'Can an unreachable cycle be collected?'],
  ['Memory Management', 'Long-lived references can retain otherwise unused data. Remove unnecessary listeners, timers and cache entries when their lifetimes end.', 'Owner → retained references → release when no longer needed', 'const id = setInterval(refresh, 1000);\nclearInterval(id);', 'Memory leak — unintended retention that grows memory use.', 'How can an event listener retain a large object?'],
  ['CommonJS and ES Modules', 'ES modules use static import and export syntax with live bindings. CommonJS uses require and module.exports, commonly loading synchronously in Node.js.', 'Module resolution → evaluation → cached module', 'export const rate = 0.2;\nexport default function tax(n) { return n * rate; }', 'Live binding — an imported view of an exported binding.', 'How do default and named exports differ?'],
  ['Map, Set, WeakMap and WeakSet', 'Map stores key-value pairs and Set stores unique values. Weak collections hold eligible keys weakly and do not expose enumeration.', 'Key → collection lookup → value or membership', 'const counts = new Map();\ncounts.set("a", 2);\nconst unique = new Set([1, 1, 2]);', 'SameValueZero — the equality rule used by Map keys and Set values.', 'When is a Map preferable to a plain object?'],
  ['Iterators and Generators', 'An iterator returns next results with value and done. A generator creates an iterator whose execution can pause at yield.', 'next() → yield value → suspend → next()', 'function* numbers() { yield 1; yield 2; }\nconst it = numbers(); it.next();', 'Iterable — an object providing a Symbol.iterator method.', 'How does an iterator differ from an iterable?'],
  ['Error Handling', 'Throw signals an exceptional condition. try/catch handles thrown errors and finally runs when control leaves the block.', 'Try → success or throw → catch if present → finally', 'try { JSON.parse("{"); } catch (error) { console.log(error.name); }', 'Rejection — the failed settlement of a promise.', 'Why does a surrounding synchronous try/catch miss a later rejection?'],
  ['Strict Mode', 'Strict mode changes some language semantics and turns certain mistakes into errors. ES modules and class bodies are strict automatically.', 'Strict code → enforce stricter binding and operation rules', '"use strict";\nfunction receiver() { return this; }\nreceiver();', 'Strict mode — a restricted mode of JavaScript execution.', 'How does strict mode affect this in a plain function call?'],
];

const topicPriority: Record<number, { priority: 1 | 2 | 3; interviewFocus: string }> = {
  0: { priority: 1, interviewFocus: 'Explain how bindings and execution environments are established and used.' },
  1: { priority: 1, interviewFocus: 'Trace calls, returns, recursion and stack unwinding.' },
  2: { priority: 1, interviewFocus: 'Explain declaration instantiation, initialization and the temporal dead zone.' },
  3: { priority: 1, interviewFocus: 'Explain retained lexical bindings and implement closure-based state.' },
  4: { priority: 1, interviewFocus: 'Resolve identifiers through lexical scope, shadowing and scope boundaries.' },
  5: { priority: 2, interviewFocus: 'Connect environment records, identifier resolution and closures.' },
  6: { priority: 1, interviewFocus: 'Determine this from call-site semantics, arrows, bind and construction.' },
  7: { priority: 1, interviewFocus: 'Trace property lookup, prototype chains and inheritance.' },
  8: { priority: 1, interviewFocus: 'Predict host scheduling, task boundaries and microtask checkpoints.' },
  9: { priority: 2, interviewFocus: 'Distinguish microtask ordering and host-specific scheduling.' },
  10: { priority: 1, interviewFocus: 'Trace promise states, chaining, combinators and rejection propagation.' },
  11: { priority: 1, interviewFocus: 'Explain suspension, resumption, concurrency and async error flow.' },
  12: { priority: 2, interviewFocus: 'Distinguish callback contracts and synchronous versus asynchronous invocation.' },
  13: { priority: 2, interviewFocus: 'Implement and compose reusable higher-order operations.' },
  14: { priority: 2, interviewFocus: 'Implement delegation for dynamic DOM descendants and nested targets.' },
  15: { priority: 2, interviewFocus: 'Trace event phases and distinguish propagation from default cancellation.' },
  16: { priority: 1, interviewFocus: 'Implement debounce and throttle with explicit leading/trailing semantics.' },
  17: { priority: 1, interviewFocus: 'Reason about identity, shallow copies, graph cloning and mutation.' },
  18: { priority: 1, interviewFocus: 'Explain and implement explicit receiver binding and partial arguments.' },
  19: { priority: 1, interviewFocus: 'Implement currying and distinguish it from partial application.' },
  20: { priority: 1, interviewFocus: 'Design cache keys, invalidation and bounded memoization.' },
  21: { priority: 3, interviewFocus: 'Explain reachability and diagnose retention; do not implement a production GC.' },
  22: { priority: 3, interviewFocus: 'Diagnose leaks from listeners, closures, caches and retained references.' },
  23: { priority: 2, interviewFocus: 'Compare ESM and CommonJS loading, live bindings, caching and cycles.' },
  24: { priority: 2, interviewFocus: 'Choose Map, Set and weak collections for concrete data requirements.' },
  25: { priority: 2, interviewFocus: 'Explain iteration protocols and implement focused iterator/generator examples.' },
  26: { priority: 1, interviewFocus: 'Trace thrown errors and promise rejections across sync and async boundaries.' },
  27: { priority: 2, interviewFocus: 'Recognize strict-mode semantics and their practical debugging impact.' },
};

export const jsTopics: JsTopic[] = rows.map(([title, explanation, flow, example, term, question], index) => ({
  title, explanation, flow, example, term, question, ...topicPriority[index],
}));
