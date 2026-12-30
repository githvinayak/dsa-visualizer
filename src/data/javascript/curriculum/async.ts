import type { TopicSpec } from './types';
import { e, b } from './helpers';

export const asyncTopics: TopicSpec[] = [
  {
    index: 8, dependencies: [1, 12], related: [9, 10, 11, 16],
    foundation: [
      'The host schedules tasks such as timer callbacks. JavaScript runs a task until it completes or yields control. Promise reactions run as microtasks at checkpoints.',
      'The browser event loop is specified by HTML. Node.js has its own event loop phases and a separate nextTick queue. Ordering details can differ between CommonJS and ES modules.',
      'A timer delay is a minimum scheduling threshold, not a guaranteed execution time. Long synchronous work can delay input, rendering and timers.'
    ], diagram: 'current task → microtask checkpoint → possible rendering → next task\nnew microtasks can extend a checkpoint',
    experiments: [
      e('Synchronous first', 'console.log("A"); setTimeout(()=>console.log("C"),0); console.log("B");', 'A\nB\nC', 'The timer runs after the synchronous task.', 'console.log(1); Promise.resolve().then(()=>console.log(3)); console.log(2);', '1\n2\n3', 'The reaction runs after synchronous statements.', 'let n=1; setTimeout(()=>console.log(n),0); n=2;', '2', 'The callback reads the current binding.'),
      e('Microtask priority', 'setTimeout(()=>console.log("timer"),0); Promise.resolve().then(()=>console.log("job"));', 'job\ntimer', 'The microtask runs before the timer task.', 'Promise.resolve().then(()=>console.log("job")); setTimeout(()=>console.log("timer"),0);', 'job\ntimer', 'Registration order across queues does not reverse priority.', 'queueMicrotask(()=>console.log(1)); queueMicrotask(()=>console.log(2));', '1\n2', 'Queued microtasks run in insertion order.'),
      e('Chained reactions', 'Promise.resolve().then(()=>console.log(1)).then(()=>console.log(2));', '1\n2', 'The second reaction depends on the first.', 'Promise.resolve().then(()=>{console.log(1);queueMicrotask(()=>console.log(3))}).then(()=>console.log(2));', '1\n3\n2', 'The explicit microtask is queued before the next reaction.', 'queueMicrotask(()=>{console.log(1);queueMicrotask(()=>console.log(3))}); queueMicrotask(()=>console.log(2));', '1\n2\n3', 'The new job joins the end of the queue.'),
      e('Timer order', 'setTimeout(()=>console.log("a"),0); setTimeout(()=>console.log("b"),0);', 'a\nb', 'Same-source timers scheduled together run in order in the usual browser case.', 'setTimeout(()=>console.log("late"),20); setTimeout(()=>console.log("early"),0);', 'early\nlate', 'The earlier eligible timer normally runs first.', 'const id=setTimeout(()=>console.log("x"),0); clearTimeout(id); console.log("done");', 'done', 'Cancellation prevents the pending timer callback.'),
      e('Async continuation', 'async function f(){console.log(1); await 0; console.log(3)} f(); console.log(2);', '1\n2\n3', 'Await suspends f and schedules its continuation.', 'async function f(){await 0;console.log(2)} f(); queueMicrotask(()=>console.log(3)); console.log(1);', '1\n2\n3', 'The await continuation is queued before the explicit microtask.', 'async function f(){console.log(1);return 2} const p=f(); console.log(3); p.then(console.log);', '1\n3\n2', 'The body starts synchronously and then schedules the reaction.'),
      e('Blocking work', 'let n=0; setTimeout(()=>console.log(n),0); for(let i=0;i<3;i++)n++;', '3', 'The loop completes before the timer can run.', 'let n=0; queueMicrotask(()=>console.log(n)); n=4;', '4', 'The job reads after the task completes.', 'const f=()=>console.log("later"); Promise.resolve().then(f); console.log("now");', 'now\nlater', 'Registering a reaction does not invoke f immediately.')
    ],
    diagnoses: [
      b('setTimeout(()=>console.log(1),0); console.log(2);', '2 then 1', 'A timer is scheduled for later.', 'Move dependent work into the callback or await a promise.'),
      b('let x=0; setTimeout(()=>console.log(x),0); x=9;', '9', 'The callback reads a live binding.', 'Capture a separate value for a snapshot.'),
      b('Promise.resolve().then(()=>console.log(2)); console.log(1);', '1 then 2', 'A reaction is a microtask.', 'Sequence dependent work in the reaction.'),
      b('const start=Date.now(); while(Date.now()-start<100){}', 'Unresponsive UI', 'Synchronous work blocks the current task.', 'Split work into chunks or use a worker for CPU-heavy work.'),
      b('let i=0; function f(){if(i++<3)queueMicrotask(f)} f(); setTimeout(()=>console.log(i),0);', '4', 'The checkpoint drains newly queued microtasks.', 'Yield to a task when other tasks need a chance to run.')
    ],
    questions: [
      ['What does zero delay mean?', 'The timer becomes eligible after the host’s minimum delay.'],
      ['When are promise reactions run?', 'At a microtask checkpoint after current synchronous work.'],
      ['What differs in Node.js?', 'Node has event loop phases and a nextTick queue with its own scheduling rules.'],
      ['Can microtasks delay rendering?', 'Yes. A long checkpoint can delay the next rendering opportunity.'],
      ['How can CPU work affect a timer?', 'It can keep the stack busy past the timer threshold.']
    ]
  },
  {
    index: 9, dependencies: [8, 10], related: [11, 16, 26],
    foundation: [
      'Promise reactions and queueMicrotask callbacks use the microtask queue in browsers. A checkpoint drains the queue, including jobs added by earlier jobs.',
      'Macrotask is a common informal name for a task. Timers and many DOM events schedule tasks. There are multiple task sources, so do not assume a single global FIFO across all sources.',
      'Node.js also has process.nextTick, which is not a browser API. Its ordering relative to promise jobs depends on the execution context. Use explicit dependencies instead of relying on incidental scheduling.'
    ], diagram: 'task finishes → [microtask A, microtask B] → drain\nA queues C → [B, C] → empty → next eligible task',
    experiments: [
      e('Queue order', 'queueMicrotask(()=>console.log(1)); queueMicrotask(()=>console.log(2));', '1\n2', 'Both jobs are queued in order.', 'queueMicrotask(()=>{console.log(1);queueMicrotask(()=>console.log(3))}); queueMicrotask(()=>console.log(2));', '1\n2\n3', 'The nested job is appended.', 'Promise.resolve().then(()=>console.log(1)); queueMicrotask(()=>console.log(2));', '1\n2', 'Both callbacks enter the same browser microtask queue.'),
      e('Timer versus job', 'setTimeout(()=>console.log(2),0); queueMicrotask(()=>console.log(1));', '1\n2', 'The checkpoint precedes the timer task.', 'setTimeout(()=>console.log(3),0); Promise.resolve().then(()=>console.log(1)); console.log(2);', '2\n1\n3', 'Sync work finishes, then the reaction, then the timer.', 'setTimeout(()=>{console.log(1);queueMicrotask(()=>console.log(2))},0); setTimeout(()=>console.log(3),0);', '1\n2\n3', 'A checkpoint follows the first timer callback.'),
      e('Promise chain', 'Promise.resolve(1).then(x=>{console.log(x);return x+1}).then(console.log);', '1\n2', 'The next reaction receives the prior result.', 'Promise.resolve().then(()=>console.log(1)); Promise.resolve().then(()=>console.log(2));', '1\n2', 'Independent reactions are queued in registration order.', 'Promise.resolve().then(()=>console.log(1)).then(()=>console.log(3)); queueMicrotask(()=>console.log(2));', '1\n2\n3', 'The second then is queued after the first runs.'),
      e('Await ordering', 'async function f(){await 0;console.log(1)} f(); queueMicrotask(()=>console.log(2));', '1\n2', 'Await queues the continuation first.', 'async function f(){console.log(1);await 0;console.log(3)} f(); console.log(2);', '1\n2\n3', 'The initial body runs synchronously.', 'queueMicrotask(()=>console.log(1)); async function f(){await 0;console.log(2)} f();', '1\n2', 'The explicit microtask was queued first.'),
      e('Rejection reactions', 'Promise.reject(1).catch(x=>console.log(x)); console.log(2);', '2\n1', 'Catch schedules a rejection reaction.', 'Promise.resolve(2).then(()=>{throw 3}).catch(console.log); console.log(1);', '1\n3', 'The thrown value rejects the next promise.', 'Promise.resolve(1).then(x=>x+1).then(console.log); queueMicrotask(()=>console.log(0));', '0\n2', 'The explicit job runs before the second reaction.'),
      e('Queue draining', 'let n=0; function f(){if(++n<3)queueMicrotask(f)} f(); setTimeout(()=>console.log(n),0);', '3', 'All chained microtasks drain before the timer.', 'let n=0; queueMicrotask(()=>n++); console.log(n);', '0', 'Logging happens before the checkpoint.', 'let n=0; queueMicrotask(()=>n++); queueMicrotask(()=>console.log(n));', '1', 'The second job observes the first update.')
    ],
    diagnoses: [
      b('Promise.resolve().then(()=>console.log(1)); console.log(2);', '2 then 1', 'A then handler is deferred.', 'Put dependent work in the chain.'),
      b('Promise.resolve().then(()=>console.log(1)).then(()=>console.log(3)); queueMicrotask(()=>console.log(2));', '1 2 3', 'The second reaction is queued later.', 'Account for each reaction’s enqueue time.'),
      b('let n=0; queueMicrotask(()=>n=1); console.log(n);', '0', 'The assignment is deferred.', 'Read n in a later callback.'),
      b('function f(){queueMicrotask(f)} f(); setTimeout(()=>console.log(1),0);', 'Timer starves', 'Each microtask adds another before the queue empties.', 'Bound the work and yield through tasks.'),
      b('async function f(){await 0;return 2} console.log(f()===2);', 'false', 'An async function returns a promise.', 'Await the result or use then.')
    ],
    questions: [
      ['What is a microtask checkpoint?', 'A point where queued microtasks are drained.'],
      ['Is macrotask a formal ECMAScript queue?', 'No. It is a common term for host tasks.'],
      ['Can a microtask enqueue another?', 'Yes. The new job can run in the same checkpoint.'],
      ['Why can microtasks starve timers?', 'A checkpoint continues until its queue is empty.'],
      ['Is nextTick a browser API?', 'No. It is provided by Node.js.']
    ]
  },
  {
    index: 10, dependencies: [3, 8, 9], related: [11, 26],
    foundation: [
      'A promise is pending, fulfilled or rejected. Resolving a promise with another promise or thenable makes it adopt that outcome. Resolution and fulfillment are different concepts.',
      'Then returns a new promise. A handler’s return value resolves that promise, and a thrown error rejects it. Returning a promise connects asynchronous work to the chain.',
      'Promise.all preserves input order and rejects on the first rejection. allSettled reports every outcome. Neither automatically cancels work already started.'
    ], diagram: 'p.then(handler) → new promise q\nreturn value → fulfill q | throw → reject q | promise → adopt',
    experiments: [
      e('Chaining values', 'Promise.resolve(2).then(x=>x+3).then(console.log);', '5', 'The returned number fulfills the next promise.', 'Promise.resolve(2).then(x=>x*2).then(x=>console.log(x+1));', '5', 'Each handler receives the preceding result.', 'Promise.resolve(1).then(()=>{}).then(x=>console.log(x));', 'undefined', 'A handler without a return produces undefined.'),
      e('Rejections', 'Promise.reject(Error(\"bad\")).catch(e=>console.log(e.message));', 'bad', 'Catch receives the rejection reason.', 'Promise.resolve(1).then(()=>{throw Error(\"oops\")}).catch(e=>console.log(e.message));', 'oops', 'A thrown error rejects the next promise.', 'Promise.reject(2).catch(x=>x+1).then(console.log);', '3', 'Returning a value from catch recovers the chain.'),
      e('Adoption', 'Promise.resolve(1).then(x=>Promise.resolve(x+2)).then(console.log);', '3', 'The returned promise is adopted.', 'Promise.resolve(2).then(()=>Promise.reject(\"no\")).catch(console.log);', 'no', 'The adopted rejection propagates.', 'Promise.resolve(Promise.resolve(4)).then(console.log);', '4', 'Resolve adopts the inner promise.'),
      e('All results', 'Promise.all([Promise.resolve(2),1]).then(x=>console.log(x.join(\",\")));', '2,1', 'All preserves input positions.', 'Promise.all([]).then(x=>console.log(x.length));', '0', 'An empty input fulfills with an empty array.', 'Promise.all([3,Promise.resolve(2)]).then(x=>console.log(x.join()));', '3,2', 'Plain values are treated as fulfilled inputs.'),
      e('Settled outcomes', 'Promise.allSettled([Promise.resolve(1),Promise.reject(2)]).then(x=>console.log(x.map(v=>v.status).join()));', 'fulfilled,rejected', 'Each outcome has a status.', 'Promise.all([Promise.reject(\"x\"),2]).catch(console.log);', 'x', 'All rejects when an input rejects.', 'Promise.allSettled([]).then(x=>console.log(x.length));', '0', 'AllSettled handles an empty iterable.'),
      e('Finally', 'Promise.resolve(2).finally(()=>console.log(\"done\")).then(console.log);', 'done\n2', 'Finally runs cleanup and preserves the value.', 'Promise.reject(\"bad\").finally(()=>{}).catch(console.log);', 'bad', 'Successful cleanup preserves rejection.', 'Promise.resolve(1).finally(()=>{throw \"new\"}).catch(console.log);', 'new', 'A thrown cleanup error replaces the outcome.')
    ],
    diagnoses: [
      b('Promise.resolve(2).then(x=>{x+1}).then(console.log);', 'undefined', 'The handler omits return.', 'Return x+1.'),
      b('Promise.resolve(1).then(()=>Promise.reject(\"x\"));', 'Unhandled rejection may be reported', 'The returned chain has no rejection handler.', 'Handle the returned promise at the caller boundary.'),
      b('Promise.resolve(1).then(()=>{Promise.resolve(2)}).then(console.log);', 'undefined', 'The inner promise is not returned.', 'Return the inner promise.'),
      b('const p=Promise.resolve(2); console.log(p+1);', '[object Promise]1', 'The promise is an object.', 'Read its value with await or then.'),
      b('Promise.all([Promise.resolve(1),Promise.reject(\"x\")]).then(console.log);', 'Rejected aggregate', 'One rejected input rejects all.', 'Handle rejection or use allSettled for partial results.')
    ],
    questions: [
      ['How many times can a promise settle?', 'Once, as fulfilled or rejected.'],
      ['What does then return?', 'A new promise.'],
      ['What does catch do?', 'Registers a rejection handler.'],
      ['Does Promise.all cancel remaining inputs?', 'No. Already started operations continue.'],
      ['How do all and allSettled differ?', 'All rejects on failure; allSettled reports every outcome.']
    ]
  },
  {
    index: 11, dependencies: [8, 10], related: [26, 16, 21],
    foundation: [
      'An async function returns a promise. Await resolves its operand and suspends the function until the resulting promise settles. A rejection resumes as a throw.',
      'Sequential awaits are appropriate when later operations depend on earlier results. Start independent operations together and await Promise.all when all results are required.',
      'AbortController is a host API used by fetch and other cooperating APIs. Pass the signal to the operation and handle cancellation. Aborting does not undo completed side effects.'
    ], diagram: 'async call → synchronous prefix → await → suspend\nsettlement → resume → return resolves / throw rejects',
    experiments: [
      e('Return wrapping', 'async function f(){return 3} f().then(console.log);', '3', 'The returned value fulfills the promise.', 'async function f(){throw Error(\"bad\")} f().catch(e=>console.log(e.message));', 'bad', 'Throw rejects the returned promise.', 'async function f(){return Promise.resolve(4)} f().then(console.log);', '4', 'The async result adopts the returned promise.'),
      e('Suspension', 'async function f(){console.log(1);await 0;console.log(3)} f();console.log(2);', '1\n2\n3', 'The function suspends at await.', 'async function f(){const n=await 2;return n+1} f().then(console.log);', '3', 'Await accepts a plain value.', 'async function f(){await 0;return 5} console.log(typeof f());', 'object', 'The immediate result is a promise object.'),
      e('Catch around await', 'async function f(){try{await Promise.reject(\"x\")}catch(e){return e}} f().then(console.log);', 'x', 'The rejection is thrown at the await expression.', 'async function f(){try{return await Promise.reject(\"bad\")}finally{console.log(\"cleanup\")}} f().catch(console.log);', 'cleanup\nbad', 'Finally runs before rejection propagates.', 'async function f(){try{await 1;return \"ok\"}finally{console.log(\"done\")}} f().then(console.log);', 'done\nok', 'Cleanup runs before the async result settles.'),
      e('Independent work', 'async function f(){return (await Promise.all([2,3])).join()} f().then(console.log);', '2,3', 'All preserves input order.', 'async function f(){const a=Promise.resolve(1),b=Promise.resolve(2); return (await Promise.all([a,b])).reduce((x,y)=>x+y,0)} f().then(console.log);', '3', 'Both operations are started before waiting.', 'async function f(){return (await Promise.allSettled([Promise.reject(1),2])).map(x=>x.status).join()} f().then(console.log);', 'rejected,fulfilled', 'AllSettled supports partial outcomes.'),
      e('Sequential dependency', 'async function f(){const a=await 2;return await a*3} f().then(console.log);', '6', 'The second calculation uses a.', 'async function f(){const a=await 2;const b=await a+1;return b} f().then(console.log);', '3', 'The second expression depends on the first result.', 'async function f(){return await 1+await 2} f().then(console.log);', '3', 'The awaits are evaluated in sequence.'),
      e('Cancellation signal', 'const c=new AbortController(); c.abort(); console.log(c.signal.aborted);', 'true', 'Abort marks the signal as aborted.', 'const c=new AbortController(); c.abort(\"stop\"); console.log(c.signal.reason);', 'stop', 'The reason is retained on the signal.', 'const c=new AbortController(); let n=0; c.signal.addEventListener(\"abort\",()=>n++); c.abort(); c.abort(); console.log(n);', '1', 'Repeated abort calls do not dispatch another abort event.')
    ],
    diagnoses: [
      b('async function f(){return 2} console.log(f()+1);', '[object Promise]1', 'An async function returns a promise.', 'Await f in an async caller.'),
      b('async function f(){try{return Promise.reject(\"x\")}catch(e){return \"caught\"}} f().catch(console.log);', 'x', 'Returning without awaiting does not throw inside the try.', 'Use return await when the local catch must handle rejection.'),
      b('async function f(){await 0;throw Error(\"x\")} f();', 'Unhandled rejection may be reported', 'The caller ignores the rejected promise.', 'Await or catch the returned promise.'),
      b('const c=new AbortController(); c.abort(); fetch(\"/items\",{signal:c.signal});', 'Fetch rejects', 'The signal was already aborted.', 'Use a new controller for a new operation and handle rejection.'),
      b('async function f(){return [1,2].map(async x=>x*2)} f().then(x=>console.log(x[0]));', 'Promise object', 'Map returns an array of promises.', 'Await Promise.all over the mapped results.')
    ],
    questions: [
      ['What does await do?', 'Suspends the current async function until the operand settles.'],
      ['Does await block the whole thread?', 'No. Other scheduled work can run.'],
      ['When is concurrency useful?', 'For independent operations whose results can be awaited together.'],
      ['What is an AbortSignal?', 'A host object communicating cancellation to cooperating operations.'],
      ['Does abort roll back writes?', 'No. A remote operation may already have completed.']
    ]
  }
];
