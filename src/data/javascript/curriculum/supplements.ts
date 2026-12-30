import type { DeepUnit } from '../deep/types';

type Addition = { foundation?: string[]; examples?: DeepUnit['examples']; environmentExamples?: DeepUnit['environmentExamples'] };
export const topicAdditions: Record<number, Addition> = {
  4: {
    foundation: [
      'Primitive values include undefined, null, booleans, numbers, bigints, strings and symbols. Objects and functions have identity. Assignment copies the value, including an object reference.',
      'ToBoolean treats false, zero, negative zero, 0n, NaN, empty strings, null and undefined as falsy. Ordinary objects are truthy. Loose equality applies coercion rules; strict equality does not coerce operands.',
      'A binding’s scope and a value’s type are separate concerns. Object.is differs from strict equality for NaN and signed zero. Browser document.all has a legacy falsy exception.'
    ],
    examples: [
      ['Coercion', 'console.log(0==false,0===false);', 'true false', 'Loose equality converts the operands; strict equality preserves their types.'],
      ['Falsy values', 'console.log(Boolean([]),Boolean(\"\"),Boolean(0));', 'true false false', 'An empty array is an object and is truthy.'],
      ['Identity', 'console.log({}==={},Object.is(NaN,NaN),NaN===NaN);', 'false true false', 'Object identity and numeric equality have different rules.']
    ],
  },
  7: {
    foundation: ['Optional chaining short-circuits on null or undefined. Nullish coalescing supplies a fallback only for nullish values. Logical assignment evaluates the right side only when its condition requires assignment.'],
    examples: [
      ['Optional access', 'const o={};console.log(o.user?.name??\"guest\");', 'guest', 'The missing user short-circuits property access.'],
      ['Logical assignment', 'let n=0;n??=4;console.log(n);', '0', 'Nullish assignment preserves zero.'],
      ['Getter on prototype', 'const p={get x(){return this.n}};const o=Object.create(p);o.n=3;console.log(o.x);', '3', 'The inherited getter uses the receiver.']
    ],
  },
  12: {
    environmentExamples: [
      ['Browser callback', 'Browser DOM', 'const button = document.querySelector(\"button\");\nbutton?.addEventListener(\"click\", event => console.log(event.type));', 'The browser invokes the callback on a click. Remove it with the same reference when its owner is disposed.']
    ],
  },
  13: {
    foundation: ['Map, filter and reduce do not mutate the outer array themselves. Sort, reverse and splice do. Callbacks can still mutate shared objects. The copying methods toSorted, toReversed and toSpliced create new arrays in supporting runtimes.'],
  },
  14: {
    environmentExamples: [
      ['Delegated list', 'Browser DOM', 'const list = document.querySelector(\"ul\");\nlist?.addEventListener(\"click\", event => {\n  const target = event.target;\n  const item = target instanceof Element ? target.closest(\"li\") : null;\n  if (item && list.contains(item)) console.log(item.textContent);\n});', 'A single listener handles current and future list items.']
    ],
  },
  15: {
    environmentExamples: [
      ['Capture and bubble', 'Browser DOM', 'const parent = document.querySelector(\"#parent\");\nparent?.addEventListener(\"click\", () => console.log(\"capture\"), { capture: true });\nparent?.addEventListener(\"click\", () => console.log(\"bubble\"));', 'A click on a descendant visits the parent in capture and bubble phases.']
    ],
  },
  16: {
    environmentExamples: [
      ['Cancel stale search', 'Browser fetch', 'let current;\nasync function search(query) {\n  current?.abort();\n  const controller = new AbortController();\n  current = controller;\n  try {\n    const response = await fetch(\"/search?q=\" + encodeURIComponent(query), { signal: controller.signal });\n    const data = await response.json();\n    if (current === controller) console.log(data);\n  } catch (error) { if (!controller.signal.aborted) throw error; }\n}', 'A new request aborts the previous one and checks identity before displaying results. Call search through a debounce wrapper when appropriate.']
    ],
  },
  17: {
    foundation: ['Object spread, array spread and destructuring use different protocols. Object spread copies own enumerable properties, while array spread consumes an iterable. Neither deep-clones nested objects.'],
    examples: [
      ['Primitive copy', 'let a=1;let b=a;b=2;console.log(a,b);', '1 2', 'Primitive assignments are independent values.'],
      ['Nested binding', 'const {a:{n=0}={}}={a:{n:2}};console.log(n);', '2', 'Nested destructuring reads the inner value.'],
      ['Spread precedence', 'const o={...{n:1},n:2};console.log(o.n);', '2', 'Later properties overwrite earlier ones.']
    ],
    environmentExamples: [
      ['React state update', 'React application', 'setState(previous => ({\n  ...previous,\n  settings: { ...previous.settings, theme: \"dark\" }\n}));', 'The functional updater uses the latest state and copies the changed path.']
    ],
  },
  20: {
    environmentExamples: [
      ['Cache an expensive calculation', 'Node.js or browser', 'const cache = new Map();\nfunction square(n) {\n  if (!cache.has(n)) cache.set(n, n * n);\n  return cache.get(n);\n}', 'A bounded cache may be preferable when the input domain is large.']
    ],
  },
  22: {
    environmentExamples: [
      ['Process a stream', 'Node.js', 'import { createReadStream } from \"node:fs\";\nlet bytes = 0;\nfor await (const chunk of createReadStream(\"input.txt\")) {\n  bytes += chunk.length;\n}\nconsole.log(bytes);', 'The async iterator consumes Buffer chunks incrementally. Stream errors reject the iteration and the stream is closed on exit.']
    ],
  },
  23: {
    environmentExamples: [
      ['Load on demand', 'Browser or Node.js module', 'async function formatReport(data) {\n  const { format } = await import(\"./formatter.js\");\n  return format(data);\n}', 'Dynamic import returns a promise for a module namespace. The host resolves the module specifier.']
    ],
  },
  26: {
    environmentExamples: [
      ['Express response boundary', 'Express', 'app.get(\"/items\", async (req, res, next) => {\n  try { res.json(await listItems()); }\n  catch (error) { next(error); }\n});', 'Forward a failed asynchronous operation to the application’s error handler.']
    ],
  },
};

const additions: Record<number, { predictions: DeepUnit['predictions']; bugs: DeepUnit['bugs'] }> = {
  17: {
    predictions: [
      ['let a=1,b=a;b=3;console.log(a,b);', '1 3', ['Copy the primitive.', 'Reassign only b.']],
      ['const a={n:1};const b=a;b.n=2;console.log(a.n);', '2', ['Both bindings identify the same object.', 'The property write is visible through a.']],
      ['let n=0;const {x=++n}={x:null};console.log(x,n);', 'null 0', ['Read null.', 'The default is skipped.']],
      ['let x=0;x||=4;console.log(x);', '4', ['Zero is falsy.', 'The assignment runs.']]
    ],
    bugs: [
      ['const a={s:{n:1}};const b={...a};b.s.n=2;', 'a.s.n becomes 2', 'The nested object is shared.', 'Copy the nested path before updating.'],
      ['const o={n:0};console.log(o.n||5);', '5', 'Logical OR treats zero as falsy.', 'Use ?? if only null and undefined should default.']
    ],
  },
  23: {
    predictions: [
      ['// a.cjs\nmodule.exports={n:2};\n// main.cjs\nconsole.log(require(\"./a.cjs\").n);', '2', ['Evaluate a.cjs.', 'Read the exported n.']],
      ['// a.cjs\nexports.n=1;exports={n:2};\n// main.cjs\nconsole.log(require(\"./a.cjs\").n);', '1', ['Mutate the original exports.', 'Rebinding exports does not replace module.exports.']],
      ['// a.mjs\nexport let n=1;export function inc(){n++}\n// main.mjs\nimport {n,inc} from \"./a.mjs\";inc();console.log(n);', '2', ['Link the live binding.', 'Increment in the exporter.', 'Read the updated binding.']],
      ['// a.mjs\nexport default 4;\n// main.mjs\nconst m=await import(\"./a.mjs\");console.log(m.default);', '4', ['Await module loading.', 'Read the default export from the namespace.']]
    ],
    bugs: [
      ['// a.cjs\nexports={n:2};', 'Empty exported object', 'Reassignment changes only the local exports variable.', 'Assign module.exports instead.'],
      ['// a.mjs\nexport const n=1;\n// main.mjs\nimport {n} from \"./a.mjs\";n=2;', 'TypeError', 'An imported binding cannot be assigned by the importer.', 'Update through an exported function or use a local variable.']
    ],
  },
  24: {
    predictions: [
      ['const m=new Map([[NaN,2]]);console.log(m.get(NaN));', '2', ['Map uses SameValueZero.', 'NaN matches NaN.']],
      ['const s=new Set([1,2]);s.delete(1);s.add(1);console.log([...s].join());', '2,1', ['Delete the first entry.', 'Reinsertion appends it.']],
      ['const m=new Map([[\"a\",1],[\"b\",2]]);m.set(\"a\",3);console.log([...m.keys()].join());', 'a,b', ['Updating a key preserves its insertion position.']],
      ['const k={};const w=new WeakMap([[k,4]]);console.log(w.get(k),w.has({}));', '4 false', ['The original identity matches.', 'A new object does not match.']]
    ],
    bugs: [
      ['const m=new Map([[\"a\",0]]);if(!m.get(\"a\"))console.log(\"missing\");', 'Logs missing', 'A stored zero is falsy.', 'Use has to test membership.'],
      ['const s=new Set([{},{}]);console.log(s.size);', '2', 'Distinct objects have distinct identities.', 'Deduplicate by a stable property when value equality is intended.']
    ],
  },
};

export function enrichExisting(unit: DeepUnit, index: number, dependencies: number[], related: number[], task: string): DeepUnit {
  const extra = additions[index];
  return { ...unit, foundation: [...unit.foundation, ...(topicAdditions[index]?.foundation ?? [])],
    examples: [...unit.examples, ...(topicAdditions[index]?.examples ?? [])],
    predictions: [...unit.predictions, ...extra.predictions],
    predictionLevels: Array.from({ length: 12 }, (_, i) => i < 3 ? 'Beginner' : i < 7 ? 'Intermediate' : 'Advanced'),
    requireReasoning: true, bugs: [...unit.bugs, ...extra.bugs],
    assignments: [...unit.assignments, 'lesson-' + index, task,
      ...(index === 17 ? ['lesson-21'] : index === 23 ? ['lesson-18'] : ['lesson-20']),
    ].filter((id, i, all) => all.indexOf(id) === i).slice(0, 5),
    dependencies, related, environmentExamples: topicAdditions[index]?.environmentExamples,
    assessment: [
      [
        'Explain the central mechanism of ' + unit.title + ' and identify a misconception that causes incorrect reasoning.',
        unit.foundation.join(' '),
        [],
        'Conceptual understanding',
      ],
      [
        'Define ' + unit.terms[0][0] + ' and distinguish it from a closely related concept.',
        unit.terms[0][1] + ' ' + unit.distinction,
        [],
        'Technical terminology',
      ],
      [
        'Predict the output, then trace each relevant step: ' + unit.predictions[0][0],
        'Expected output: ' + unit.predictions[0][1] + '. ' + unit.predictions[0][2].join(' '),
        [],
        'Output prediction',
      ],
      [
        'Implement a focused solution using the topic-specific task "' + task + '". State the invariant and test a boundary case.',
        'Use the dedicated "' + task + '" task. Explain the invariant and demonstrate correct behavior for normal and boundary inputs.',
        [],
        'Implementation',
      ],
      [
        'Debug this example: ' + unit.bugs[0][0],
        unit.bugs[0][1] + '. ' + unit.bugs[0][2] + ' ' + unit.bugs[0][3],
        [],
        'Debugging',
      ],
      [
        'Explain ' + unit.title + ' in an interview. Cover the mechanism, precise terminology and one practical trade-off.',
        unit.answer60,
        [],
        'Interview communication',
      ],
    ],
  };
}
