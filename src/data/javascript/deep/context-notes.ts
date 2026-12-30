export const contextNotes: { title: string; text: string; code?: string; output?: string; why?: string }[] = [
  {
    title: 'Global scripts, modules and CommonJS',
    text: 'A browser classic script uses a global environment with both object and declarative records. Top-level var can become a global object property. Module bindings live in a module environment. Node CommonJS evaluates code in a wrapper with module-local bindings.',
    code: '// Browser classic script\nvar visible = 1;\nlet lexical = 2;\nconsole.log(globalThis.visible, Object.hasOwn(globalThis, "lexical"));',
    output: '1 false', why: 'The var declaration can use the global object record. The let binding is stored in the declarative record.',
  },
  {
    title: 'Module and wrapper this',
    text: 'In an ES module, top-level this is undefined. In a Node CommonJS file, top-level this is normally module.exports. A plain function call has its own this rules, independent of the module’s top-level this.',
    code: '// Node CommonJS file, example.cjs\nconsole.log(this === module.exports);\nfunction f() { "use strict"; return this; }\nconsole.log(f() === undefined);',
    output: 'true\ntrue', why: 'The wrapper receives module.exports as its receiver. The strict function preserves undefined for a plain call.',
  },
  {
    title: 'Direct eval and strict environments',
    text: 'A direct eval call can read the caller’s lexical bindings. Strict eval keeps its var declarations in its own environment. An indirect call evaluates in the global environment. Prefer ordinary functions for application logic.',
    code: 'function read() {\n  "use strict";\n  const n = 3;\n  return eval("n + 1");\n}\nconsole.log(read());',
    output: '4', why: 'The direct eval reads n from the caller’s lexical environment.',
  },
  {
    title: 'Eval declaration lifetime',
    text: 'Eval introduces evaluation state and may create an environment for its declarations. In strict eval, var does not introduce a binding into the surrounding function. Lexical declarations in eval are scoped to the eval code.',
    code: 'function f() {\n  "use strict";\n  eval("var x = 2");\n  return typeof x;\n}\nconsole.log(f());',
    output: 'undefined', why: 'The strict eval’s x is not visible to the surrounding function.',
  },
  {
    title: 'Context stack versus lexical chain',
    text: 'The caller determines which context is below the current one on the stack. The function’s definition determines its outer lexical link. These paths can differ, especially when a function is passed as a callback.',
    code: 'const x = 1;\nfunction read() { return x; }\nfunction caller() { const x = 2; return read(); }\nconsole.log(caller());',
    output: '1', why: 'The stack contains caller while read runs, but read resolves x in the global lexical environment.',
  },
  {
    title: 'Engine model and optimization',
    text: 'Environment records and context stacks describe observable semantics. An engine may keep a value in a register, allocate a captured binding differently, or inline a call. The teaching simulator records conceptual frames and retains history for inspection.',
  },
];
