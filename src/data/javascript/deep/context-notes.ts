export const contextNotes: { title: string; text: string; code?: string; output?: string; why?: string }[] = [
  {
    title: 'Global scripts, modules and CommonJS',
    text: 'A browser classic script has a global environment with object and declarative records. A top-level var can create a global object property, while top-level let and const do not. ES modules use module scope. Node CommonJS evaluates each file in a wrapper, so top-level declarations are module-local.',
    code: '// Browser classic script\nvar visible = 1;\nlet lexical = 2;\nconsole.log(globalThis.visible, Object.hasOwn(globalThis, "lexical"));',
    output: '1 false',
    why: 'The var declaration can create a global object property. The lexical binding is stored separately.',
  },
  {
    title: 'Top-level this depends on the host module form',
    text: 'In an ES module, top-level this is undefined. In a Node CommonJS file, top-level this is normally module.exports. Do not confuse top-level this with the this value of an ordinary function call.',
    code: '// Node CommonJS file, example.cjs\nconsole.log(this === module.exports);\nfunction f() { "use strict"; return this; }\nconsole.log(f() === undefined);',
    output: 'true\ntrue',
    why: 'The CommonJS wrapper receives module.exports as its receiver. The strict function preserves undefined for a plain call.',
  },
  {
    title: 'Call stack versus lexical lookup',
    text: 'The caller determines which context is below the current one on the call stack. The function definition determines its outer lexical environment. These paths differ when a function is called by a function with a different local variable of the same name.',
    code: 'const x = 1;\nfunction read() { return x; }\nfunction caller() { const x = 2; return read(); }\nconsole.log(caller());',
    output: '1',
    why: 'caller is active below read on the stack, but read resolves x through the environment where read was defined.',
  },
  {
    title: 'Specification model versus engine implementation',
    text: 'Execution contexts, environment records and stack behavior describe required observable semantics. An engine may keep values in registers, optimize or inline calls, and avoid allocating a literal object for every specification record. The model explains behavior; it is not a representation to implement in application code.',
  },
];
