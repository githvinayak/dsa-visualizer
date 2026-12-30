import type { TopicSpec } from './types';
import { e, b } from './helpers';

export const functionTopics: TopicSpec[] = [
  {
    index: 12, dependencies: [3, 4], related: [8, 13, 16],
    foundation: [
      'A callback is a function supplied to another operation for invocation. Array methods often call callbacks synchronously. Timers and promise reactions invoke callbacks later.',
      'Parameters are bindings in a function declaration or expression. Arguments are values supplied at a call. Defaults apply to undefined, and a rest parameter collects remaining arguments into an array.',
      'A callback can close over surrounding bindings. Ordinary callback receivers depend on how the receiving API invokes them. Use an arrow or bind when a particular lexical receiver is required.'
    ], diagram: 'caller → passes function → receiving operation → invokes callback\nsync: map invokes during call | async: timer invokes later',
    experiments: [
      e('Synchronous callback', '[1,2].forEach(x=>console.log(x*2));', '2\n4', 'ForEach invokes the callback for each element.', '[3,4].map(x=>x+1).forEach(console.log);', '4 0 4,5\n5 1 4,5', 'ForEach passes value, index and array to console.log.', 'function run(cb){return cb(3)} console.log(run(x=>x*2));', '6', 'The receiver invokes cb immediately.'),
      e('Deferred callback', 'setTimeout(()=>console.log(\"later\"),0); console.log(\"now\");', 'now\nlater', 'The timer schedules a later task.', 'function run(cb){cb()} run(()=>console.log(1)); console.log(2);', '1\n2', 'A callback can run synchronously.', 'Promise.resolve(3).then(x=>console.log(x)); console.log(1);', '1\n3', 'A promise reaction is scheduled later.'),
      e('Defaults', 'function f(x=4){return x} console.log(f(),f(null));', '4 null', 'Null is supplied and does not trigger a default.', 'function f(x=4){return x} console.log(f(0),f(undefined));', '0 4', 'Only undefined triggers the initializer.', 'function f(a=2,b=a+1){return b} console.log(f());', '3', 'The later default can read a.'),
      e('Rest arguments', 'function f(...xs){return xs.length} console.log(f(1,2));', '2', 'Rest collects the arguments into an array.', 'function f(a,...xs){return a+xs.length} console.log(f(4,8,9));', '6', 'The first argument binds a and the rest has length two.', 'function f(...xs){return xs.length} console.log(f());', '0', 'No arguments produces an empty rest array.'),
      e('Function values', 'const f=function(x){return x+1}; const g=f; console.log(g(2));', '3', 'Assigning a function value does not invoke it.', 'function run(f){return f(4)} console.log(run(x=>x*2));', '8', 'The arrow is passed as a value.', 'const f=()=>2; console.log(typeof f);', 'function', 'A function is callable.'),
      e('Captured state', 'function make(){let n=0;return ()=>++n} const cb=make(); console.log(cb(),cb());', '1 2', 'The callback retains n.', 'let n=1; const cb=()=>n; n=5; console.log(cb());', '5', 'The closure reads a live binding.', 'const a={n:2,read(){return this.n}}; console.log(a.read.bind(a)());', '2', 'Bind supplies a stable receiver.')
    ],
    diagnoses: [
      b('setTimeout(console.log(\"now\"),0);', 'Logs immediately', 'The call is evaluated before setTimeout.', 'Pass a function such as () => console.log(\"later\").'),
      b('const a=[1,2]; a.forEach(x=>x*2); console.log(a.join());', '1,2', 'ForEach discards returned values.', 'Use map to collect transformed values.'),
      b('function f(x=1){return x} console.log(f(null));', 'null', 'Defaults only apply to undefined.', 'Use nullish coalescing if null should also default.'),
      b('const o={n:2,read(){return this.n}}; [o.read].map(f=>f());', 'TypeError in strict code', 'The callback lost its receiver.', 'Pass o.read.bind(o).'),
      b('function f(...xs){return xs} f([1,2]);', 'Nested array', 'The array is one argument.', 'Call f(...values) to spread the iterable.')
    ],
    questions: [
      ['Must callbacks be asynchronous?', 'No. The receiving operation determines invocation timing.'],
      ['How do parameters differ from arguments?', 'Parameters are bindings; arguments are supplied values.'],
      ['When do defaults run?', 'When the corresponding argument is undefined.'],
      ['What does rest collect?', 'The remaining arguments into an array.'],
      ['How does a declaration differ from an expression?', 'A declaration has declaration-instantiation rules; an expression is evaluated where it occurs.']
    ]
  },
  {
    index: 13, dependencies: [12, 3], related: [18, 19, 20],
    foundation: [
      'A higher-order function accepts a function, returns one, or both. Array map transforms elements, filter selects elements, and reduce accumulates a result.',
      'These methods are synchronous for ordinary arrays. Map creates a new array; forEach discards callback return values. Some array methods mutate the input, including sort, splice and reverse.',
      'Choose a simple loop when it makes control flow clearer. An array-like object has indexed properties and length; it need not be iterable. Array.from accepts either form.'
    ], diagram: 'input array → map(transform) → filter(predicate) → reduce(accumulate)\nfunction → wrapper function → reusable behavior',
    experiments: [
      e('Mapping', 'console.log([1,2].map(x=>x*2).join());', '2,4', 'Map collects each callback result.', 'console.log([3,4].map(x=>x+1).join());', '4,5', 'Each element is transformed.', 'console.log([1,2].forEach(x=>x*2));', 'undefined', 'ForEach returns undefined.'),
      e('Filtering', 'console.log([1,2,3].filter(x=>x%2).join());', '1,3', 'Truthy predicate results keep elements.', 'console.log([0,1,2].filter(Boolean).join());', '1,2', 'Zero is falsy.', 'const a=[1,2]; const b=a.filter(x=>x>1); console.log(a.join(),b.join());', '1,2 2', 'Filter creates a new outer array.'),
      e('Reducing', 'console.log([2,3].reduce((a,x)=>a+x,0));', '5', 'The accumulator begins at zero.', 'console.log([].reduce((a,x)=>a+x,0));', '0', 'The initial value handles empty input.', 'console.log([2,3].reduce((a,x)=>a*x));', '6', 'Without an initial value the first element is the accumulator.'),
      e('Composition', 'const f=x=>x*2,g=x=>x+1; const h=x=>f(g(x)); console.log(h(2));', '6', 'G runs before f.', 'const f=x=>x+1,g=x=>x*2; console.log([2].map(x=>f(g(x)))[0]);', '5', 'The order of operations matters.', 'const f=x=>x+1; console.log([1,2].map(f).join());', '2,3', 'The function is passed to map.'),
      e('Mutation', 'const a=[3,1]; const b=a.sort((x,y)=>x-y); console.log(a===b,a.join());', 'true 1,3', 'Sort mutates and returns the array.', 'const a=[3,1]; const b=a.toSorted((x,y)=>x-y); console.log(a.join(),b.join());', '3,1 1,3', 'ToSorted returns a new array in modern runtimes.', 'const a=[1,2]; const b=a.slice().reverse(); console.log(a.join(),b.join());', '1,2 2,1', 'Reverse mutates the slice.'),
      e('Array-like values', 'const a={0:\"x\",1:\"y\",length:2}; console.log(Array.from(a).join());', 'x,y', 'Array.from reads indexed properties.', 'console.log(Array.from({length:3},(_,i)=>i).join());', '0,1,2', 'The mapper receives each index.', 'console.log([...new Set([2,2,1])].join());', '2,1', 'Set is iterable and preserves insertion order.')
    ],
    diagnoses: [
      b('console.log([1,2].map(x=>{x*2}).join());', ',', 'The block body omits return.', 'Return the value or use a concise arrow body.'),
      b('[].reduce((a,b)=>a+b);', 'TypeError', 'Empty input has no initial accumulator.', 'Supply an initial value.'),
      b('const a=[10,2]; a.sort(); console.log(a.join());', '10,2', 'Default sorting compares strings.', 'Provide a numeric comparator.'),
      b('const x=[1,2].forEach(n=>n*2); console.log(x);', 'undefined', 'ForEach discards results.', 'Use map for transformations.'),
      b('const a={0:\"x\",length:1}; [...a];', 'TypeError', 'An array-like object need not be iterable.', 'Use Array.from(a) or implement the iterator protocol.')
    ],
    questions: [
      ['What makes a function higher order?', 'It accepts or returns a function.'],
      ['How does map differ from forEach?', 'Map collects results; forEach returns undefined.'],
      ['Does sort mutate?', 'Yes. ToSorted creates a new array.'],
      ['What does reduce need for empty input?', 'An explicit initial accumulator.'],
      ['Is array-like the same as iterable?', 'No. Iterable values provide a Symbol.iterator method.']
    ]
  },
  {
    index: 18, dependencies: [6, 12], related: [3, 19, 13],
    foundation: [
      'Call invokes a function with an explicit receiver and individual arguments. Apply accepts an array-like argument list. Bind creates a new function with a receiver and optional leading arguments.',
      'Arrow functions ignore explicit receiver arguments. Bound functions retain their bound receiver for ordinary calls. When a bound constructable function is invoked with new, construction has its own receiver rules.',
      'These methods are useful for adapting callbacks and invoking methods with a chosen receiver. Prefer direct method calls when no adaptation is needed.'
    ], diagram: 'fn.call(receiver, a, b) → invoke now\nfn.apply(receiver, [a,b]) → invoke now\nfn.bind(receiver, a) → function waiting for b',
    experiments: [
      e('Call', 'function f(x){return this.n+x} console.log(f.call({n:2},3));', '5', 'Call provides the receiver and argument.', 'function f(a,b){return this.n+a+b} console.log(f.call({n:1},2,3));', '6', 'Arguments follow the receiver individually.', 'function f(){return this.n} console.log(f.call({n:8}));', '8', 'A receiver can be supplied without arguments.'),
      e('Apply', 'function f(a,b){return this.n+a+b} console.log(f.apply({n:1},[2,3]));', '6', 'Apply expands the argument list.', 'function f(a){return a} console.log(f.apply(null,{0:4,length:1}));', '4', 'The argument list can be array-like.', 'function f(){return arguments.length} console.log(f.apply(null,null));', '0', 'Null means no arguments.'),
      e('Bind', 'function f(x){return this.n+x} const g=f.bind({n:3},2); console.log(g());', '5', 'Bind fixes both receiver and first argument.', 'function f(x){return this.n+x} const g=f.bind({n:4}); console.log(g(2),g(3));', '6 7', 'Later arguments are supplied at invocation.', 'function f(){return this.n} const g=f.bind({n:1}); console.log(g.call({n:2}));', '1', 'Call cannot override the bound receiver.'),
      e('Arrow functions', 'const o={n:2,make(){return ()=>this.n}}; console.log(o.make().call({n:8}));', '2', 'The arrow retains lexical this.', 'function f(){return ()=>this.n} console.log(f.call({n:3})());', '3', 'The outer ordinary call sets the captured receiver.', 'const o={n:4,make(){return ()=>this.n}}; const f=o.make().bind({n:9}); console.log(f());', '4', 'Binding an arrow cannot change this.'),
      e('Borrowing methods', 'console.log(Array.prototype.join.call({0:\"a\",1:\"b\",length:2},\"-\"));', 'a-b', 'Join works on an array-like receiver.', 'console.log(Array.prototype.slice.call({0:\"x\",length:1}).join());', 'x', 'Slice reads indexed properties.', 'console.log(Object.prototype.toString.call([]));', '[object Array]', 'The method reports the array tag.'),
      e('Constructing bound functions', 'function A(n){this.n=n} const B=A.bind({n:0},3); console.log(new B().n);', '3', 'New creates the receiver and uses the bound argument.', 'function A(n){this.n=n} const B=A.bind(null,2); console.log(new B() instanceof A);', 'true', 'The constructed instance uses A’s prototype.', 'function f(){return this.n} console.log(f.call({n:1}),f.apply({n:2}));', '1 2', 'Each invocation has its own receiver.')
    ],
    diagnoses: [
      b('function f(x){return x} const n=f.bind(null,2); console.log(n===2);', 'false', 'Bind returns a function.', 'Invoke n() to get the result.'),
      b('function f(a,b){return a+b} console.log(f.apply(null,2,3));', 'TypeError', 'Apply expects an array-like second argument.', 'Use f.call(null,2,3) or f.apply(null,[2,3]).'),
      b('const o={n:1,f:()=>this.n}; o.f.call({n:2});', 'Unexpected receiver', 'An arrow ignores the supplied receiver.', 'Use an ordinary function for dynamic this.'),
      b('function f(){return this.n} const g=f.bind({n:1}); g.bind({n:2})();', '1', 'A second bind cannot replace the first receiver.', 'Bind the original function instead.'),
      b('function f(a,b){return a+b} f.call([2,3]);', 'NaN', 'The array is the receiver, not the arguments.', 'Use f.apply(null,[2,3]).')
    ],
    questions: [
      ['Which method invokes immediately?', 'Call and apply.'],
      ['What does bind return?', 'A new bound function.'],
      ['Can call rebind a bound receiver?', 'No for ordinary calls.'],
      ['Can apply accept an array-like object?', 'Yes.'],
      ['Does bind affect an arrow’s this?', 'No.']
    ]
  },
  {
    index: 19, dependencies: [3, 13], related: [18, 20, 12],
    foundation: [
      'Currying represents a multi-argument operation as a sequence of functions. A curried binary add can be called as add(2)(3). Partial application fixes some arguments and returns a function expecting the rest.',
      'Closures retain earlier arguments. A generic curry helper must define how it determines arity. Function.length excludes parameters after the first default and does not count rest parameters.',
      'Currying can specialize reusable formatters and predicates. For a single simple call, ordinary functions are often easier to read.'
    ], diagram: 'add(2) → closure {a:2} → call (3) → 5\npartial(fn, 2) → wrapper(...rest) → fn(2, ...rest)',
    experiments: [
      e('Curried addition', 'const add=a=>b=>a+b; console.log(add(2)(3));', '5', 'The outer call captures a.', 'const mul=a=>b=>a*b; console.log(mul(3)(4));', '12', 'The inner call supplies b.', 'const sub=a=>b=>a-b; console.log(sub(8)(3));', '5', 'Argument order affects subtraction.'),
      e('Reusable specialization', 'const add=a=>b=>a+b; const plus=add(4); console.log(plus(1),plus(2));', '5 6', 'The same captured value is reused.', 'const scale=a=>b=>a*b; const double=scale(2); console.log(double(3),double(5));', '6 10', 'The specialized function retains its factor.', 'const label=p=>n=>p+n; console.log(label(\"id:\")(7));', 'id:7', 'The prefix is captured.'),
      e('Independent partials', 'const add=a=>b=>a+b; const x=add(1),y=add(5); console.log(x(2),y(2));', '3 7', 'Each call captures its own a.', 'const f=a=>b=>a-b; console.log(f(9)(2),f(2)(9));', '7 -7', 'Argument order remains explicit.', 'const f=a=>b=>c=>a+b+c; console.log(f(1)(2)(3));', '6', 'Three calls supply three arguments.'),
      e('Partial application', 'function add(a,b){return a+b} const plus=add.bind(null,2); console.log(plus(3));', '5', 'Bind fixes the first argument.', 'const f=(a,b,c)=>a+b+c; const g=f.bind(null,1,2); console.log(g(3));', '6', 'Two leading arguments are fixed.', 'const f=(a,b)=>a*b; const g=(...xs)=>f(2,...xs); console.log(g(4));', '8', 'A wrapper can partially apply arguments.'),
      e('Declared arity', 'function f(a,b=2,c){} console.log(f.length);', '1', 'Length stops before the first default.', 'function f(a,...rest){} console.log(f.length);', '1', 'Rest is excluded from length.', 'console.log(((a,b,c)=>a+b+c).length);', '3', 'Three ordinary parameters count.'),
      e('Captured values', 'let n=2; const f=x=>y=>x+y; const g=f(n); n=9; console.log(g(1));', '3', 'The parameter x received the earlier value.', 'const obj={n:2}; const f=o=>()=>o.n; const g=f(obj); obj.n=4; console.log(g());', '4', 'The captured object is shared.', 'const f=a=>b=>a+b; console.log(typeof f(1));', 'function', 'Partial application returns a callable.')
    ],
    diagnoses: [
      b('const add=a=>b=>a+b; console.log(add(2,3));', 'Function', 'The outer arrow uses only its first argument.', 'Call add(2)(3).'),
      b('const sub=a=>b=>a-b; sub(3)(8);', '-5', 'The order is first minus second.', 'Choose and document the intended argument order.'),
      b('function f(a,b=2){} console.log(f.length);', '1', 'Length stops at a default parameter.', 'Supply an explicit arity to the curry helper.'),
      b('const make=()=>{let n=0;return a=>++n+a}; const f=make();', 'State changes between calls', 'The closure captures mutable state.', 'Use a pure function if repeated calls must agree.'),
      b('const f=a=>b=>a+b; const g=f; console.log(g+1);', 'String coercion', 'The function has not been applied.', 'Apply both arguments before arithmetic.')
    ],
    questions: [
      ['What is currying?', 'Transforming a multi-argument operation into chained functions.'],
      ['How does partial application differ?', 'It fixes some arguments without requiring unary stages.'],
      ['Why can length mislead a curry helper?', 'Defaults and rest parameters affect the reported arity.'],
      ['Can a partial be reused?', 'Yes. Its captured arguments remain available.'],
      ['When is currying useful?', 'When repeatedly specializing an operation by configuration.']
    ]
  }
];
