import type { TopicSpec } from './types';
import { e, b } from './helpers';

export const runtimeTopics: TopicSpec[] = [
  {
    index: 1, dependencies: [0], related: [2, 8, 23],
    foundation: [
      'An active function call adds an execution context to the stack. Returning or throwing unwinds active calls. Recursive calls each have their own bindings.',
      'The stack is a language-level model. Engines can optimize physical frames. Browsers and Node.js impose implementation-dependent limits, so avoid relying on a particular recursion depth.',
      'A stack trace describes active calls at the time an error was captured. Asynchronous continuations run later through host scheduling and do not keep the original synchronous stack active.'
    ],
    diagram: 'global → outer → inner\n                 ← return\n       ← return\nThrow unwinds frames until a matching handler.',
    experiments: [
      e('Nested calls', 'function a(){return b()+1} function b(){return 2} console.log(a());', '3', 'b returns 2 to a, then a returns 3.', 'function a(){return b()} function b(){return 7} console.log(a());', '7', 'The inner result is returned unchanged.', 'function f(){console.log("in")} f(); console.log("out");', 'in\nout', 'The call completes before the following statement.'),
      e('Argument evaluation', 'function f(x){return x} console.log(f(2+3));', '5', 'Evaluate the argument before entering f.', 'function f(x){return x*2} console.log(f(3+1));', '8', 'The argument becomes 4 before multiplication.', 'function f(x){return x} let n=1; console.log(f(n++),n);', '1 2', 'Post-increment passes the old value.'),
      e('Recursive base case', 'function n(x){return x===0?0:1+n(x-1)} console.log(n(3));', '3', 'Three pending additions unwind after the base case.', 'function n(x){return x===0?1:2*n(x-1)} console.log(n(3));', '8', 'The base returns 1 and each frame doubles it.', 'function sum(x){return x===0?0:x+sum(x-1)} console.log(sum(3));', '6', 'Pending additions combine 1, 2 and 3.'),
      e('Independent frames', 'function f(n){if(n===0)return 0; const saved=n; return saved+f(n-1)} console.log(f(2));', '3', 'Each call has its own saved binding.', 'function f(n){const saved=n; return n? saved+f(n-1):saved} console.log(f(3));', '6', 'Each recursive frame retains a different saved value.', 'function f(n){if(n===0)return 1; const x=n; f(n-1); return x} console.log(f(2));', '2', 'The outer frame retains its own x.'),
      e('Unwinding', 'function f(){try{return 1}finally{console.log("cleanup")}} console.log(f());', 'cleanup\n1', 'Finally runs before the return completes.', 'function f(){try{throw Error()}finally{console.log("done")}} try{f()}catch{console.log("caught")}', 'done\ncaught', 'Cleanup runs during unwinding before the outer catch.', 'function f(){try{return 1}finally{return 2}} console.log(f());', '2', 'A return in finally replaces the pending return.'),
      e('Deferred continuation', 'console.log("start"); Promise.resolve().then(()=>console.log("later")); console.log("end");', 'start\nend\nlater', 'The reaction runs after the current synchronous work.', 'function f(){return Promise.resolve(4).then(x=>x+1)} f().then(console.log);', '5', 'The reaction receives the fulfilled value in a later job.', 'function f(){Promise.resolve().then(()=>console.log("job")); console.log("call")} f(); console.log("return");', 'call\nreturn\njob', 'The original call returns before the reaction runs.')
    ],
    diagnoses: [
      b('function f(n){return 1+f(n-1)} f(2);', 'RangeError in common engines', 'There is no reachable base case.', 'Return 0 when n is 0 and validate the input.'),
      b('function f(){try{return 1}finally{return 2}}', 'Returns 2', 'Finally replaces the pending return.', 'Avoid returning from finally.'),
      b('function f(n){if(n===0)return 0; 1+f(n-1)} console.log(f(1));', 'undefined', 'The outer call does not return the computed value.', 'Return the recursive expression.'),
      b('function f(){throw Error("x")} function g(){f(); console.log("done")} g();', 'done is skipped', 'The throw unwinds g before its next statement.', 'Catch at an appropriate boundary or use finally for cleanup.'),
      b('const x=f(); function f(){return Promise.resolve(1).then(n=>n+1)} console.log(x+1);', '[object Promise]1', 'The call returns a promise immediately.', 'Await the promise in an async function before adding.')
    ],
    questions: [
      ['What does the execution stack model?', 'The active execution contexts, with the running context at the top.'],
      ['What ends a synchronous call?', 'Normal return or abrupt completion such as a throw.'],
      ['Why can recursion overflow?', 'The runtime has finite resources for active calls.'],
      ['Does a timer retain an active call frame?', 'No. Its callback is scheduled for later invocation.'],
      ['When is an explicit stack useful?', 'When deep traversal could exceed call-stack limits or needs pause and resume control.']
    ]
  },
  {
    index: 2, dependencies: [0, 4], related: [3, 5, 27],
    foundation: [
      'Declaration instantiation establishes bindings before evaluation of the corresponding statements. Function declarations can be initialized early; var is initialized to undefined. Lexical bindings remain uninitialized until their declaration is evaluated.',
      'The temporal dead zone lasts from entering a scope until initialization. Reading an uninitialized binding throws ReferenceError, even with typeof. A missing identifier behaves differently with typeof.',
      'Block functions in non-strict scripts have legacy web compatibility rules. Prefer explicit declarations in modules and avoid relying on those rules. A function expression is initialized when its containing expression runs.'
    ],
    diagram: 'Enter scope → create bindings\nvar → undefined   function → callable\nlet / const → uninitialized → declaration → value',
    experiments: [
      e('Var initialization', 'console.log(x); var x=3;', 'undefined', 'The var binding exists with undefined before assignment.', 'var x; console.log(x); x=4;', 'undefined', 'Declaration alone does not assign a value.', 'var x=2; var x; console.log(x);', '2', 'Redeclaration does not reset the existing value.'),
      e('Function declaration', 'console.log(f()); function f(){return 4}', '4', 'The function declaration is initialized before this call.', 'console.log(add(2)); function add(n){return n+1}', '3', 'The declaration provides a callable binding.', 'function f(){return 1} console.log(f());', '1', 'The initialized function returns normally.'),
      e('Lexical initialization', 'let x; console.log(x);', 'undefined', 'Evaluating let x initializes it to undefined.', 'const x=5; console.log(x);', '5', 'Const initializes at its declaration.', 'let x=2; {let x=3; console.log(x)} console.log(x);', '3\n2', 'The block binding is separate from the outer one.'),
      e('Function expressions', 'const f=function(){return 8}; console.log(f());', '8', 'The expression creates a function and initializes f.', 'let f=()=>3; console.log(f());', '3', 'The arrow is created at evaluation time.', 'var f; console.log(typeof f); f=()=>1;', 'undefined', 'The var binding has not yet received the function.'),
      e('Typeof and missing names', 'console.log(typeof neverDeclared);', 'undefined', 'Typeof handles an unresolvable reference specially.', 'console.log(typeof x); var x=1;', 'undefined', 'The initialized var contains undefined.', 'try{typeof x; let x=1}catch(e){console.log(e.name)}', 'ReferenceError', 'The lexical binding exists but is uninitialized.'),
      e('Shadowing before declaration', 'let x=1; {try{console.log(x)}catch(e){console.log(e.name)} let x=2}', 'ReferenceError', 'The inner x shadows the outer x throughout the block.', 'let x=3; {try{typeof x}catch(e){console.log(e.name)} const x=4}', 'ReferenceError', 'Typeof cannot read an uninitialized lexical binding.', 'let x=1; {let x=2} console.log(x);', '1', 'The inner declaration does not assign the outer binding.')
    ],
    diagnoses: [
      b('console.log(x); let x=1;', 'ReferenceError', 'x is in its temporal dead zone.', 'Initialize x before reading it.'),
      b('f(); const f=()=>1;', 'ReferenceError', 'The const binding is uninitialized.', 'Move the call after initialization.'),
      b('f(); var f=()=>1;', 'TypeError', 'f is undefined at the call.', 'Assign the function before calling it.'),
      b('let x=1; {console.log(x); let x=2}', 'ReferenceError', 'The inner binding shadows x from block entry.', 'Move the read before the block or rename the inner variable.'),
      b('const x;', 'SyntaxError', 'A const declaration requires an initializer.', 'Supply an initializer or use let for a later assignment.')
    ],
    questions: [
      ['Is hoisting a physical move of source code?', 'No. It is a teaching term for observable declaration-instantiation behavior.'],
      ['When is var initialized?', 'During declaration instantiation, to undefined unless another declaration supplies a value.'],
      ['When is a let binding initialized?', 'When evaluation reaches its declaration.'],
      ['How does a function expression differ from a declaration?', 'The expression creates a function when evaluated; a declaration has its own instantiation rules.'],
      ['Why can typeof throw?', 'It throws when resolving a lexical binding that is still uninitialized.']
    ]
  },
  {
    index: 3, dependencies: [4, 5], related: [17, 18, 19],
    foundation: [
      'A closure combines a function with access to its surrounding lexical environment. Captured bindings can change over time, and multiple closures can share the same binding.',
      'Each invocation of a factory creates fresh local bindings. Closures created in that invocation can retain them after the factory returns. Reachability determines lifetime, not the presence of a return statement.',
      'Closures support private state, callbacks and partial application. Retaining a large object through a long-lived callback can increase memory use. Engines may optimize what is actually retained.'
    ],
    diagram: 'counter() → environment {n:0} ← returned function\nnext() → read n → increment → write n\nsecond counter() → separate environment',
    experiments: [
      e('Persistent state', 'function make(){let n=0; return ()=>++n} const f=make(); console.log(f(),f());', '1 2', 'Both calls update the same captured n.', 'function make(){let n=4; return ()=>--n} const f=make(); console.log(f(),f());', '3 2', 'Pre-decrement returns each updated value.', 'function make(){let n=0; return ()=>n++} const f=make(); console.log(f(),f());', '0 1', 'Post-increment returns the prior value.'),
      e('Independent instances', 'function make(){let n=0; return ()=>++n} const a=make(),b=make(); console.log(a(),b());', '1 1', 'Each call to make creates a new n.', 'function make(){let n=0; return ()=>++n} const a=make(),b=make(); a(); console.log(a(),b());', '2 1', 'Only a has already incremented its binding.', 'function make(){let n=0; return {inc:()=>++n,read:()=>n}} const x=make(); x.inc(); console.log(x.read());', '1', 'Two methods share the same environment.'),
      e('Live bindings', 'let x=1; const read=()=>x; x=3; console.log(read());', '3', 'The closure reads the binding at call time.', 'function f(){let x=1; const read=()=>x; x=5; return read} console.log(f()());', '5', 'The captured binding changes before return.', 'let x=2; const f=()=>x; const g=()=>++x; g(); console.log(f());', '3', 'Both functions refer to x.'),
      e('Loop bindings', 'const f=[]; for(let i=0;i<3;i++)f.push(()=>i); console.log(f.map(g=>g()).join(","));', '0,1,2', 'Let creates a per-iteration binding.', 'const f=[]; for(var i=0;i<3;i++)f.push(()=>i); console.log(f.map(g=>g()).join(","));', '3,3,3', 'All functions read the same var after the loop.', 'const f=[]; for(var i=0;i<2;i++)f.push(((v)=>()=>v)(i)); console.log(f[0](),f[1]());', '0 1', 'The factory parameter is separate for each call.'),
      e('Partial application', 'const add=a=>b=>a+b; const plus=add(4); console.log(plus(2),plus(5));', '6 9', 'The returned function retains a=4.', 'const scale=a=>b=>a*b; console.log(scale(3)(2));', '6', 'The second call supplies b.', 'const format=p=>v=>p+v; const f=format("id:"); console.log(f(7));', 'id:7', 'The prefix is captured by the returned function.'),
      e('Private state', 'function box(){let v=1;return {get:()=>v,set:n=>v=n}} const b=box(); b.set(8); console.log(b.get());', '8', 'Get and set share v without exposing the binding.', 'function box(){let v=0;return {inc:()=>++v,get:()=>v}} const a=box(),b=box(); a.inc(); console.log(b.get());', '0', 'The second box has independent state.', 'function make(){const a=[1]; return ()=>a.length} console.log(make()());', '1', 'The returned function can access the array after make returns.')
    ],
    diagnoses: [
      b('const f=[]; for(var i=0;i<3;i++)f.push(()=>i); console.log(f[0]());', '3 instead of 0', 'All closures share the var binding.', 'Use let in the loop or a factory parameter.'),
      b('function counter(){let n=0; return ()=>++n} console.log(counter()(),counter()());', '1 1', 'Each factory call creates a fresh binding.', 'Store one returned function and call it twice.'),
      b('let n=1; const read=()=>n; n=2; console.log(read());', '2 instead of 1', 'The closure reads a live binding.', 'Capture a separate value if a snapshot is required.'),
      b('function make(){let n=0; ()=>++n} console.log(make()());', 'TypeError', 'The inner function is never returned.', 'Return the arrow function.'),
      b('const f=(x=>()=>x)(2); console.log(f+1);', 'Function coerced to a string', 'f is a function and has not been invoked.', 'Call f() before adding.')
    ],
    questions: [
      ['What does a closure retain access to?', 'Bindings in its lexical environment.'],
      ['Do closures snapshot values automatically?', 'No. They access bindings, which may change.'],
      ['When do closures share state?', 'When they reference the same binding from the same invocation.'],
      ['How does a closure support memoization?', 'It can retain a cache across calls.'],
      ['What can a long-lived closure retain?', 'Objects reachable through its captured bindings.']
    ]
  },
  {
    index: 4, dependencies: [0], related: [2, 3, 5],
    foundation: [
      'Scope determines where a binding can be referenced. Lexical nesting determines the chain searched for an identifier. A nearer binding shadows an outer binding with the same name.',
      'Let, const and class declarations are block scoped. Var is scoped to the containing function or script environment. Top-level bindings differ between scripts, ES modules and Node.js CommonJS files.',
      'A const binding cannot be reassigned, but an object it refers to may be mutated. Prefer small scopes to reduce accidental shadowing and clarify ownership.'
    ],
    diagram: 'inner block → function environment → outer environment\nlookup stops at the first matching binding, even if uninitialized',
    experiments: [
      e('Block scope', 'let x=1; {let x=2; console.log(x)} console.log(x);', '2\n1', 'The inner x shadows the outer x.', 'const x=4; {const x=5; console.log(x)} console.log(x);', '5\n4', 'Separate blocks allow distinct const bindings.', 'let x=1; {x=3} console.log(x);', '3', 'Without a new declaration the outer binding is updated.'),
      e('Function scope', 'function f(){if(true){var x=4} return x} console.log(f());', '4', 'Var belongs to the function scope.', 'function f(){for(var i=0;i<2;i++){} return i} console.log(f());', '2', 'The loop does not create a var scope.', 'function f(){if(true){let x=4} return typeof x} console.log(f());', 'undefined', 'The block binding is unavailable outside.'),
      e('Lexical lookup', 'const x=1; function f(){return x} function g(){const x=2;return f()} console.log(g());', '1', 'f resolves x where it was defined.', 'const x=3; function f(){return x} {const x=8; console.log(f())}', '3', 'The caller block does not affect f.', 'function f(){const x=2;return ()=>x} const x=9; console.log(f()());', '2', 'The returned closure retains f’s local binding.'),
      e('Const and objects', 'const x={n:1}; x.n=2; console.log(x.n);', '2', 'The property changes while the binding remains constant.', 'const a=[]; a.push(1); console.log(a.length);', '1', 'Push mutates the array.', 'const a={}; try{a={}}catch(e){console.log(e.name)}', 'TypeError', 'Reassignment to const is rejected at runtime.'),
      e('Parameter scope', 'function f(x=2){return x} console.log(f(),f(0));', '2 0', 'The default applies only to undefined.', 'function f(a=2,b=a+1){return b} console.log(f());', '3', 'A later default can read an earlier parameter.', 'function f(a=b,b=2){return a} try{f()}catch(e){console.log(e.name)}', 'ReferenceError', 'b is uninitialized when a’s default runs.'),
      e('Loop scope', 'const a=[]; for(let i=0;i<2;i++)a.push(()=>i); console.log(a[0](),a[1]());', '0 1', 'Each iteration has its own binding.', 'const a=[]; for(var i=0;i<2;i++)a.push(()=>i); console.log(a[0](),a[1]());', '2 2', 'Both callbacks read the final var value.', 'let i=0; while(i<2)i++; console.log(i);', '2', 'The same outer binding is updated.')
    ],
    diagnoses: [
      b('{let x=1} console.log(x);', 'ReferenceError', 'The binding is local to the block.', 'Declare x in the intended outer scope.'),
      b('const a={}; a={n:1};', 'TypeError', 'Const prevents reassignment.', 'Update the property or use let for reassignment.'),
      b('const a=[]; for(var i=0;i<2;i++)a.push(()=>i); console.log(a[0]());', '2', 'The callbacks share one binding.', 'Use let for per-iteration bindings.'),
      b('function f(a=b,b=2){return a} f();', 'ReferenceError', 'The later parameter is uninitialized.', 'Put the dependency first or compute it inside the body.'),
      b('let x=1; {console.log(x); let x=2}', 'ReferenceError', 'The inner declaration shadows the outer binding.', 'Rename the inner binding or initialize it before reading.')
    ],
    questions: [
      ['What determines lexical scope?', 'The syntactic nesting of declarations.'],
      ['How does var differ from let?', 'Var is function or script scoped; let is block scoped.'],
      ['What is shadowing?', 'A nearer declaration hiding an outer binding.'],
      ['Does const freeze an object?', 'No. It prevents reassignment of the binding.'],
      ['What is a default parameter?', 'An initializer evaluated when the argument is undefined.']
    ]
  },
  {
    index: 5, dependencies: [0, 4], related: [2, 3, 7],
    foundation: [
      'An environment record associates names with bindings. A lexical environment links a record to an outer environment. These are specification abstractions, not required engine data structures.',
      'Identifier resolution searches outward from the current lexical environment. A matching uninitialized binding stops the search and throws on access. The caller’s local names do not change the function’s lexical parent.',
      'Functions retain their defining environment. Object property lookup follows a different mechanism through prototypes. Global scripts and modules have different top-level environment arrangements.'
    ],
    diagram: 'function local {x} → enclosing function {y} → outer environment\nresolve y: miss local → hit enclosing\nresolve this.x: property lookup on receiver',
    experiments: [
      e('Definition site', 'const x=1; function f(){return x} function g(){const x=2;return f()} console.log(g());', '1', 'f was defined in the environment containing x=1.', 'function make(){const x=4;return ()=>x} console.log(make()());', '4', 'The returned function retains the environment of make.', 'let x=2; function f(){return x} {let x=8; console.log(f())}', '2', 'A caller’s block does not become the lexical parent.'),
      e('Shadowing', 'let x=1; function f(){let x=3;return x} console.log(f(),x);', '3 1', 'The local binding is found first.', 'let x=2; function f(){return x} x=5; console.log(f());', '5', 'Resolution finds the outer binding’s current value.', 'let x=1; {let x=4; console.log(x)} console.log(x);', '4\n1', 'Each block resolves its nearest binding.'),
      e('Nested lookup', 'function a(){const x=2;return function(){return x}} console.log(a()());', '2', 'The inner function searches its outer environment.', 'function a(){let x=2;return ()=>++x} const f=a(); console.log(f(),f());', '3 4', 'The captured binding is updated on each call.', 'function a(){const x=1;return ()=>{const x=2;return x}} console.log(a()());', '2', 'The local x stops the search.'),
      e('Uninitialized binding', 'let x=1; {try{console.log(x)}catch(e){console.log(e.name)} let x=2}', 'ReferenceError', 'The inner uninitialized binding blocks lookup of the outer x.', 'function f(){return x; let x=2} try{f()}catch(e){console.log(e.name)}', 'ReferenceError', 'The declaration exists but execution never initializes it.', 'function f(){let x;return x} console.log(f());', 'undefined', 'The declaration initializes x to undefined.'),
      e('Binding versus property', 'const o={x:3}; const x=1; console.log(x,o.x);', '1 3', 'Identifier resolution and property access use different operations.', 'const o=Object.create({x:6}); const x=2; console.log(x,o.x);', '2 6', 'The inherited property is found on the prototype.', 'const x=4; const o={x:9,read(){return this.x}}; console.log(o.read());', '9', 'The receiver determines this.x.'),
      e('Module-like isolation', 'function make(){let n=0; return {read:()=>n,inc:()=>++n}} const a=make(); a.inc(); console.log(a.read());', '1', 'Both methods reference the same n.', 'function make(){let n=0; return ()=>++n} const a=make(),b=make(); console.log(a(),b());', '1 1', 'Separate invocations create separate environments.', 'function make(x){return ()=>x} console.log(make(3)());', '3', 'The parameter remains accessible to the closure.')
    ],
    diagnoses: [
      b('const x=1; function f(){return x} function g(){const x=2;return f()} console.log(g());', '1 instead of 2', 'f uses its definition environment.', 'Pass x as a parameter if the caller should choose it.'),
      b('let x=1; {console.log(x);let x=2}', 'ReferenceError', 'The inner binding is uninitialized.', 'Initialize the inner x before reading.'),
      b('function f(){const x=2} console.log(x);', 'ReferenceError', 'The local binding is outside the caller’s environment chain.', 'Return the value from f.'),
      b('function f(){let n=0;return ()=>++n} const a=f(),b=f(); console.log(a(),b());', '1 1', 'Each invocation creates its own environment.', 'Share one returned function if a shared counter is intended.'),
      b('const obj={x:2}; function f(){return x} f();', 'ReferenceError', 'An object property does not create an identifier binding.', 'Read obj.x or pass it as an argument.')
    ],
    questions: [
      ['What does an environment record contain?', 'Bindings and operations for accessing them.'],
      ['What is the outer environment link?', 'A reference to the enclosing lexical environment.'],
      ['Does lookup skip an uninitialized binding?', 'No. Access throws.'],
      ['How does lexical lookup differ from prototype lookup?', 'Lexical lookup searches environment records; property lookup follows object semantics.'],
      ['Is an environment record a required engine object?', 'No. It is a specification abstraction.']
    ]
  }
];
