import type { TopicSpec } from './types';
import { e, b } from './helpers';

export const objectTopics: TopicSpec[] = [
  {
    index: 6, dependencies: [4, 5], related: [7, 16, 24],
    foundation: [
      'For an ordinary function, the call form determines this. A method call uses the object to the left of the property access. Extracting the function does not retain that receiver.',
      'Arrow functions capture this lexically and cannot be rebound by call, apply or bind. Strict ordinary calls without a receiver get undefined; sloppy calls can substitute the global object.',
      'A constructor invoked with new receives a newly created receiver unless its return rules replace it with an object. Module top-level this is undefined. Browser script and Node CommonJS top levels differ.'
    ], diagram: 'obj.method() → receiver obj\nconst f = obj.method; f() → no explicit receiver\nf.call(other) → receiver other',
    experiments: [
      e('Method receiver', 'const o={n:3,read(){return this.n}}; console.log(o.read());', '3', 'The reference o.read supplies o as this.', 'const o={n:4,read(){return this.n}}; console.log(o.read.call({n:8}));', '8', 'Call explicitly supplies the receiver.', 'const a={n:2,read(){return this.n}}, b={n:5,read:a.read}; console.log(b.read());', '5', 'The receiver is b at the call site.'),
      e('Extracted methods', 'const o={read(){\"use strict\";return this}}; const f=o.read; console.log(f()===undefined);', 'true', 'A strict plain call has undefined this.', 'const o={n:4,read(){return this.n}}; const f=o.read.bind(o); console.log(f());', '4', 'Bind returns a callable with a fixed receiver.', 'const o={n:6,read(){return this.n}}; const f=o.read.bind(o); console.log(f.call({n:1}));', '6', 'Call cannot replace a bound receiver.'),
      e('Arrow capture', 'const o={n:2,read(){return ()=>this.n}}; console.log(o.read()());', '2', 'The arrow captures this from read.', 'const o={n:3,read(){return ()=>this.n}}; const f=o.read(); console.log(f.call({n:9}));', '3', 'An arrow ignores an explicit receiver.', 'const o={n:1,read(){return ()=>this.n}}; const f=o.read(); o.n=4; console.log(f());', '4', 'The captured receiver is the same object.'),
      e('Constructor calls', 'function Item(n){this.n=n} console.log(new Item(7).n);', '7', 'New supplies a fresh receiver.', 'function Item(n){this.n=n} const a=new Item(1),b=new Item(1); console.log(a===b);', 'false', 'Each construction creates a different object.', 'function Item(){this.n=2;return {n:5}} console.log(new Item().n);', '5', 'An explicit object return replaces the receiver.'),
      e('Apply and call', 'function add(a,b){return this.n+a+b} console.log(add.call({n:1},2,3));', '6', 'Call passes individual arguments.', 'function add(a,b){return this.n+a+b} console.log(add.apply({n:2},[3,4]));', '9', 'Apply reads an array-like argument list.', 'function f(x){return this.n+x} const g=f.bind({n:2},4); console.log(g());', '6', 'Bind also fixes leading arguments.'),
      e('Class methods', 'class A{constructor(n){this.n=n} read(){return this.n}} console.log(new A(3).read());', '3', 'Class methods use the instance receiver.', 'class A{read(){return this}} const f=new A().read; console.log(f()===undefined);', 'true', 'Class methods are strict.', 'class A{n=2; read=()=>this.n} const f=new A().read; console.log(f());', '2', 'The instance field arrow captures the instance.')
    ],
    diagnoses: [
      b('const o={n:2,read(){return this.n}}; const f=o.read; f();', 'TypeError in strict code', 'The receiver was lost.', 'Bind the method or call it through o.'),
      b('const o={n:2,read:()=>this.n};', 'Unexpected receiver', 'An arrow captures outer this.', 'Use method syntax for a dynamic receiver.'),
      b('function f(){return this.n} const g=f.bind({n:1}); g.call({n:2});', 'Returns 1', 'A bound receiver cannot be replaced by call.', 'Create a new binding from f.'),
      b('const f=(x)=>x; new f(2);', 'TypeError', 'Arrow functions are not constructors.', 'Use an ordinary constructor or class.'),
      b('function f(){return this.n} f.apply({n:1},2);', 'TypeError', 'Apply expects an array-like argument list or nullish value.', 'Use call for a single argument.')
    ],
    questions: [
      ['What determines this in an ordinary call?', 'The call form and strictness.'],
      ['Can bind change an arrow’s this?', 'No. The arrow captures this lexically.'],
      ['What does new do?', 'Creates a receiver and invokes a constructor with construction semantics.'],
      ['How do call and apply differ?', 'Call takes individual arguments; apply takes an array-like list.'],
      ['Why can binding methods cost memory?', 'Each bind creates a new function retaining its receiver.']
    ]
  },
  {
    index: 7, dependencies: [4, 6], related: [15, 21, 27],
    foundation: [
      'Ordinary property lookup checks own properties, then follows the prototype chain until a property is found or the chain ends at null. An own property can shadow an inherited one.',
      'Classes create constructor and prototype relationships. Instance methods generally live on the prototype. A derived constructor must call super before accessing this.',
      'Property descriptors control writable, enumerable and configurable attributes or accessor functions. Freezing is shallow and affects own properties. Getters run on access and can compute values.'
    ], diagram: 'instance own properties → Class.prototype → Object.prototype → null\nlookup finds the nearest matching descriptor',
    experiments: [
      e('Inherited lookup', 'const p={x:2}, o=Object.create(p); console.log(o.x);', '2', 'Lookup reaches p.', 'const p={x:2},o=Object.create(p); o.x=4; console.log(o.x,p.x);', '4 2', 'An own data property shadows the inherited one.', 'const o=Object.create(null); console.log(Object.getPrototypeOf(o)===null);', 'true', 'The object has no prototype.'),
      e('Method sharing', 'class A{read(){return 2}} const a=new A(),b=new A(); console.log(a.read===b.read);', 'true', 'Both instances inherit the same method.', 'class A{constructor(n){this.n=n} read(){return this.n}} console.log(new A(4).read());', '4', 'The shared method reads the instance receiver.', 'class A{read(){return 1}} const a=new A(); console.log(Object.hasOwn(a,\"read\"));', 'false', 'The method is on A.prototype.'),
      e('Inheritance', 'class A{read(){return 1}} class B extends A{read(){return super.read()+1}} console.log(new B().read());', '2', 'Super invokes the parent method with the current receiver.', 'class A{constructor(n){this.n=n}} class B extends A{constructor(){super(3)}} console.log(new B().n);', '3', 'Super initializes the base portion of the instance.', 'class A{} class B extends A{} console.log(new B() instanceof A);', 'true', 'The prototype chain includes A.prototype.'),
      e('Descriptors', 'const o={}; Object.defineProperty(o,\"x\",{value:3}); console.log(Object.keys(o).length,o.x);', '0 3', 'DefineProperty defaults enumerable to false.', 'const o={}; Object.defineProperty(o,\"x\",{value:2,writable:false}); console.log(Object.getOwnPropertyDescriptor(o,\"x\").writable);', 'false', 'The descriptor reports non-writability.', 'const o={}; Object.defineProperty(o,\"x\",{value:1,enumerable:true}); console.log(Object.keys(o).join());', 'x', 'Enumerable own properties appear in Object.keys.'),
      e('Accessors', 'const o={n:2,get doubled(){return this.n*2}}; console.log(o.doubled);', '4', 'Reading the getter invokes it.', 'const o={n:1,set value(v){this.n=v+1}}; o.value=3; console.log(o.n);', '4', 'Assignment invokes the setter.', 'let n=0; const o={get x(){return ++n}}; console.log(o.x,o.x);', '1 2', 'Each read invokes the getter.'),
      e('Shallow freeze', 'const o=Object.freeze({child:{n:1}}); o.child.n=2; console.log(o.child.n);', '2', 'Freeze does not recursively freeze child.', 'const o=Object.freeze({x:1}); console.log(Object.getOwnPropertyDescriptor(o,\"x\").writable);', 'false', 'A frozen data property is non-writable.', 'const o={x:1}; Object.freeze(o); console.log(Object.isFrozen(o));', 'true', 'The object has no configurable or writable own data properties.')
    ],
    diagnoses: [
      b('const p={x:1}; const o=Object.create(p); o.x=2; console.log(p.x);', '1', 'Assignment creates an own property when the inherited data property is writable.', 'Read o.x for the shadowing value.'),
      b('class B extends Object{constructor(){this.x=1;super()}} new B();', 'ReferenceError', 'This is unavailable before super.', 'Call super first.'),
      b('const o=Object.freeze({a:{n:1}}); o.a.n=2;', 'Nested value changes', 'Freeze is shallow.', 'Copy or freeze the nested object according to the data contract.'),
      b('const o={get x(){return 3}}; (function(){\"use strict\";o.x=4})();', 'TypeError', 'The accessor has no setter.', 'Provide a setter or avoid assigning x.'),
      b('const o={}; Object.defineProperty(o,\"x\",{value:1}); console.log(Object.keys(o));', 'Empty array', 'DefineProperty defaults enumerable to false.', 'Set enumerable true if iteration should include x.')
    ],
    questions: [
      ['When does prototype lookup stop?', 'At the first matching property or the end of the chain.'],
      ['Where are ordinary class methods stored?', 'Usually on the class prototype.'],
      ['What does a descriptor describe?', 'A data property value and attributes or getter and setter functions.'],
      ['Is Object.freeze recursive?', 'No. It freezes own properties of the supplied object.'],
      ['How do getters affect copying?', 'Reading an enumerable getter can invoke it and copy its result.']
    ]
  }
];
