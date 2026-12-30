import type { TopicSpec } from './types';
import { e, b } from './helpers';

export const languageTopics: TopicSpec[] = [
  {
    index: 25, dependencies: [12, 24, 13], related: [17, 23, 4],
    foundation: [
      'An iterable provides a Symbol.iterator method returning an iterator. An iterator has a next method returning an object with value and done. Some iterators are themselves iterable.',
      'For-of consumes an iterable until done. Array spread and array destructuring also consume iterators. Array-like objects have indexed properties and length but need not implement the iterable protocol.',
      'A generator function returns a generator object. Yield suspends its execution and next resumes it. Return ends the generator, and early loop exit can call its return method for cleanup.'
    ], diagram: 'iterable[Symbol.iterator]() → iterator\nnext() → {value, done:false} → suspend\nnext() → {done:true} → complete',
    experiments: [
      e('Generator yield', 'function* g(){yield 1;yield 2} console.log([...g()].join());', '1,2', 'Spread consumes the yielded values.', 'function* g(){yield 3;return 4} const i=g();console.log(i.next().value,i.next().value);', '3 4', 'The return value appears in the final next result.', 'function* g(){return 9} console.log([...g()].length);', '0', 'The return value is excluded from iteration.'),
      e('Iterator state', 'const i=[4,5][Symbol.iterator]();console.log(i.next().value,i.next().value,i.next().done);', '4 5 true', 'The iterator advances on each next call.', 'const i=[1][Symbol.iterator]();i.next();console.log(i.next().done);', 'true', 'The iterator remains complete.', 'const a=[1,2];console.log([...a].join(),[...a].join());', '1,2 1,2', 'The array creates a fresh iterator each time.'),
      e('Generator suspension', 'function* g(){let n=1;yield n++;yield n} const i=g();console.log(i.next().value,i.next().value);', '1 2', 'Local state survives suspension.', 'function* g(){yield 1;yield 2} const i=g();i.next();console.log([...i].join());', '2', 'Spread resumes from the current position.', 'function* g(){yield \"a\";yield \"b\"} for(const x of g()){console.log(x);break}', 'a', 'Break stops iteration early.'),
      e('Map and Set iteration', 'const m=new Map([[\"a\",1],[\"b\",2]]);console.log([...m.keys()].join());', 'a,b', 'Map keys follow insertion order.', 'console.log([...new Set([2,1,2])].join());', '2,1', 'Set yields unique values.', 'const m=new Map([[\"a\",1]]);console.log([...m][0].join());', 'a,1', 'Map’s default iterator yields entry pairs.'),
      e('Custom iterator', 'const o={*[Symbol.iterator](){yield 2;yield 4}};console.log([...o].join());', '2,4', 'The generator implements the iterable protocol.', 'const o={*[Symbol.iterator](){yield \"x\"}};const [x]=o;console.log(x);', 'x', 'Destructuring consumes one value.', 'const o={0:\"a\",length:1};console.log(Array.from(o).join());', 'a', 'Array.from also accepts array-like input.'),
      e('Cleanup', 'function* g(){try{yield 1;yield 2}finally{console.log(\"closed\")}} for(const x of g())break;', 'closed', 'Early exit closes the generator.', 'function* g(){try{yield 1}finally{console.log(\"done\")}} const i=g();i.next();i.return();', 'done', 'Return resumes the generator for cleanup.', 'function* g(){yield 1;return 2} const i=g();i.next();console.log(i.next().done);', 'true', 'Completion sets done true.')
    ],
    diagnoses: [
      b('function* g(){yield 1} console.log(g().value);', 'undefined', 'Calling a generator returns an iterator.', 'Call g().next().value.'),
      b('const o={0:1,length:1}; [...o];', 'TypeError', 'The object has no iterator method.', 'Use Array.from(o) for array-like input.'),
      b('function* g(){yield 1} const i=g(); [...i]; console.log([...i].length);', '0', 'The iterator was consumed.', 'Create a fresh generator for another pass.'),
      b('function* g(){yield 1;return 2} console.log([...g()].join());', '1', 'Iteration excludes the return value.', 'Yield 2 if it should be part of the sequence.'),
      b('function* g(){try{yield 1}finally{console.log(\"close\")}} const i=g();i.next();', 'Cleanup has not run yet', 'The generator remains suspended.', 'Call i.return() when abandoning it.')
    ],
    questions: [
      ['What makes a value iterable?', 'A callable Symbol.iterator method.'],
      ['What does next return?', 'An iterator result with value and done.'],
      ['What does yield do?', 'Suspends generator execution and produces a value.'],
      ['Can an iterator be consumed twice?', 'A stateful iterator usually remains exhausted after consumption.'],
      ['How does for-of handle early exit?', 'It closes the iterator when the protocol provides a return method.']
    ]
  },
  {
    index: 26, dependencies: [10, 11, 12], related: [1, 23, 27],
    foundation: [
      'A throw creates an abrupt completion that unwinds calls until a matching catch handles it. Finally runs when control leaves the try or catch, including on return or throw.',
      'A promise rejection is handled by a rejection handler or an awaited expression inside try. A synchronous try around a promise creation does not catch a later rejection.',
      'Validate at boundaries and preserve useful error context. Use Error objects for failures and distinguish expected outcomes from exceptional conditions. A return or throw in finally can replace the earlier completion.'
    ], diagram: 'try → success → finally → continue\n    → throw → catch → finally → continue or propagate',
    experiments: [
      e('Catch', 'try{throw Error(\"bad\")}catch(e){console.log(e.message)}', 'bad', 'The catch receives the thrown error.', 'try{JSON.parse(\"{\")}catch(e){console.log(e.name)}', 'SyntaxError', 'Invalid JSON throws a syntax error.', 'try{console.log(\"ok\")}catch{console.log(\"bad\")}', 'ok', 'The catch is skipped when no error occurs.'),
      e('Finally', 'try{console.log(1)}finally{console.log(2)}', '1\n2', 'Finally runs after the try.', 'try{throw 1}catch(e){console.log(e)}finally{console.log(2)}', '1\n2', 'Cleanup follows the catch.', 'function f(){try{return 1}finally{console.log(2)}} console.log(f());', '2\n1', 'Finally runs before the return completes.'),
      e('Propagation', 'function a(){throw Error(\"x\")} function b(){return a()} try{b()}catch(e){console.log(e.message)}', 'x', 'The error propagates through b.', 'function f(){try{return 1}finally{return 2}} console.log(f());', '2', 'A finally return replaces the pending value.', 'function f(){throw \"x\"} try{f()}catch(e){console.log(e)}', 'x', 'Any value can be thrown, though Error is usually preferable.'),
      e('Promise rejection', 'Promise.reject(\"bad\").catch(e=>console.log(e));', 'bad', 'The rejection handler receives the reason.', 'Promise.resolve(1).then(()=>{throw \"x\"}).catch(console.log);', 'x', 'A thrown handler rejects the next promise.', 'Promise.reject(2).catch(x=>x+1).then(console.log);', '3', 'Returning a value recovers the chain.'),
      e('Await and catch', 'async function f(){try{await Promise.reject(\"x\")}catch(e){return e}} f().then(console.log);', 'x', 'Await throws the rejection inside the function.', 'async function f(){try{return await Promise.reject(\"x\")}catch{return \"ok\"}} f().then(console.log);', 'ok', 'Return await allows the local catch to handle rejection.', 'async function f(){try{await 1}finally{console.log(\"done\")}} f();', 'done', 'Cleanup runs after resumption.'),
      e('Validation', 'function n(x){if(!Number.isFinite(x))throw TypeError(\"number\");return x} try{n(\"1\")}catch(e){console.log(e.name)}', 'TypeError', 'The boundary rejects a non-number.', 'function n(x){if(x<0)throw RangeError(\"range\");return x} try{n(-1)}catch(e){console.log(e.message)}', 'range', 'A range error describes the invalid range.', 'const e=new Error(\"outer\",{cause:Error(\"inner\")});console.log(e.cause.message);', 'inner', 'Cause preserves the underlying error.')
    ],
    diagnoses: [
      b('try{Promise.reject(\"x\")}catch{console.log(\"caught\")}', 'Rejection is not caught', 'The promise rejects outside synchronous throw handling.', 'Await it inside an async try or attach catch.'),
      b('function f(){try{throw Error(\"x\")}finally{return 1}} console.log(f());', '1', 'The finally return suppresses the error.', 'Avoid returning from finally.'),
      b('Promise.resolve().then(()=>{throw Error(\"x\")});', 'Unhandled rejection may be reported', 'The resulting promise is ignored.', 'Return or handle the resulting promise.'),
      b('try{JSON.parse(\"{\")}catch(e){console.log(\"ok\")} ', 'Logs ok', 'The catch hides the parse failure.', 'Return an explicit failure or report the error at the boundary.'),
      b('async function f(){try{return Promise.reject(\"x\")}catch{return 1}} f().catch(console.log);', 'x', 'The rejection is not awaited in the try.', 'Use return await for local handling.')
    ],
    questions: [
      ['What does catch handle?', 'A throw completion from the associated try block.'],
      ['When does finally run?', 'When control leaves the associated try or catch under normal execution.'],
      ['How can finally mask an error?', 'A return or throw from finally replaces the pending completion.'],
      ['How do you catch an awaited rejection?', 'Place the await inside the try block.'],
      ['What does Error cause represent?', 'An underlying cause associated with an error.']
    ]
  },
  {
    index: 27, dependencies: [2, 4, 6], related: [7, 23, 26],
    foundation: [
      'Strict mode changes JavaScript semantics for a script or function containing a use strict directive. Modules and class bodies are strict automatically.',
      'Strict code rejects assignments to unresolvable names, changes plain-call this behavior and turns certain failed writes into errors. Some syntax accepted in sloppy code is a syntax error in strict code.',
      'A directive must appear in the directive prologue. Prefer ES modules for new code. Node CommonJS and browser classic scripts can be non-strict unless a directive applies.'
    ], diagram: 'classic script → optional directive → strict or sloppy semantics\nES module / class body → strict semantics',
    experiments: [
      e('Plain call', '\"use strict\"; function f(){return this} console.log(f()===undefined);', 'true', 'Strict calls preserve undefined this.', 'function f(){\"use strict\";return this} console.log(f()===undefined);', 'true', 'A function can have its own directive.', 'class A{f(){return this}} const f=new A().f;console.log(f()===undefined);', 'true', 'Class methods are strict.'),
      e('Undeclared assignment', '\"use strict\"; try{missingName=1}catch(e){console.log(e.name)}', 'ReferenceError', 'Strict assignment to an unresolved name throws.', 'function f(){\"use strict\";try{anotherMissing=2}catch(e){return e.name}} console.log(f());', 'ReferenceError', 'The directive applies within the function.', 'console.log(typeof neverDeclared);', 'undefined', 'Typeof has a special case for unresolved names.'),
      e('Read-only properties', '\"use strict\"; const o=Object.freeze({x:1});try{o.x=2}catch(e){console.log(e.name)}', 'TypeError', 'A failed write to a frozen data property throws.', '\"use strict\"; const o=Object.freeze({x:1});try{delete o.x}catch(e){console.log(e.name)}', 'TypeError', 'Deleting a nonconfigurable property fails.', 'const o={x:1};console.log(Reflect.set(o,\"x\",2),o.x);', 'true 2', 'Reflect.set reports success as a boolean.'),
      e("Directive placement","function f(){\"use strict\";try{return this.x}catch(e){return e.name}}console.log(f());","TypeError","The strict receiver is undefined, so property access throws.","function f(){0;\"use strict\";return this} console.log(typeof f());","object","After a non-directive the string has no directive effect in a sloppy script.","function f(){\"use strict\";return arguments.length} console.log(f(1,2));","2","Strict functions still receive arguments."),
      e('Arguments mapping', 'function f(a){\"use strict\";a=2;return arguments[0]} console.log(f(1));', '1', 'Strict arguments are not mapped to parameters.', 'function f(a){a=3;return arguments[0]} console.log(f(1));', '3', 'A simple sloppy parameter list can be mapped.', 'function f(a=1){a=3;return arguments[0]} console.log(f(2));', '2', 'Non-simple parameter lists use unmapped arguments.'),
      e("Class behavior","class A{f(){return this}}const a=new A();console.log(a.f()===a);","true","The method receiver is the instance.","function f(){\"use strict\";return this} console.log(f.call(null)===null);","true","Strict this is not converted from null.","function f(){\"use strict\";return this} console.log(f.call(2)===2);","true","Strict this is not boxed."),
    ],
    diagnoses: [
      b('\"use strict\"; x=1;', 'ReferenceError', 'The name has no binding.', 'Declare x with let or const.'),
      b('\"use strict\"; const o=Object.freeze({x:1});o.x=2;', 'TypeError', 'The write fails on a non-writable property.', 'Create a new object or avoid the write.'),
      b('function f(a=1){\"use strict\";return a}', 'SyntaxError', 'A function with non-simple parameters cannot contain a strict directive.', 'Use a strict enclosing module or remove the directive.'),
      b('function f(){0;\"use strict\";return this} console.log(f()===undefined);', 'false in a sloppy script', 'The string is outside the directive prologue.', 'Place the directive first.'),
      b('\"use strict\"; function f(a,a){return a}', 'SyntaxError', 'Strict functions cannot have duplicate parameter names.', 'Use distinct parameter names.')
    ],
    questions: [
      ['How is strict mode enabled?', 'A directive prologue or an inherently strict context such as a module.'],
      ['What happens to an undeclared assignment?', 'It throws ReferenceError in strict mode.'],
      ['Are class bodies strict?', 'Yes.'],
      ['How does this differ in a plain call?', 'Strict this remains undefined.'],
      ['Does strict mode freeze objects?', 'No. It changes certain failure behavior.']
    ]
  }
];
