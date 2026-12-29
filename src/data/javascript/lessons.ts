export interface Prediction {
  code: string;
  answer: string;
  explanation: string;
}

export interface JsLesson {
  title: string;
  flow: string;
  predictions: Prediction[];
  exercise: string;
  recall: string;
  vocabulary: string;
  model: string;
}

type Row = [string, string, [string, string, string][], string, string, string, string];
const rows: Row[] = [
  ['Array and object destructuring', 'Array positions → local bindings · object keys → local bindings', [
    ['const [a, b] = [4, 7]; console.log(a + b);', '11', 'Array destructuring reads values by position.'],
    ['const { id } = { id: 8, name: "Ada" }; console.log(id);', '8', 'Object destructuring looks up the named property.'],
    ['const [, second] = [1, 9]; console.log(second);', '9', 'An elision skips the first position.'],
  ], 'Write a function getUserLabel(user) that destructures name and id and returns "name#id".', 'How does array destructuring differ from object destructuring?', 'Binding pattern — syntax that extracts values into bindings.', 'Array patterns consume an iterable in order. Object patterns read properties by key and bind the retrieved values.'],
  ['Nested destructuring', 'Object → nested property → binding', [
    ['const { a: { b } } = { a: { b: 3 } }; console.log(b);', '3', 'The nested pattern binds b.'],
    ['const { user: { name } } = { user: { name: "Lin" } }; console.log(name);', 'Lin', 'The user property is traversed before name.'],
    ['const [[x]] = [[6]]; console.log(x);', '6', 'The inner iterable supplies x.'],
  ], 'Write getCity(user) to extract address.city from a nested object.', 'What happens if a nested object is undefined?', 'Nested binding pattern — a pattern inside another pattern.', 'Nested patterns perform another extraction. A null or undefined value cannot be destructured without an appropriate default.'],
  ['Defaults and renaming', 'Read property → undefined check → local binding', [
    ['const { x = 5 } = {}; console.log(x);', '5', 'Missing properties produce undefined and trigger the default.'],
    ['const { x: value = 2 } = { x: null }; console.log(value);', 'null', 'Defaults apply to undefined, not null.'],
    ['const { name: label } = { name: "Ada" }; console.log(label);', 'Ada', 'The local binding is named label.'],
  ], 'Write getRole(user) that returns the role, defaulting to "reader" when undefined.', 'When does a destructuring default run?', 'Default initializer — an expression evaluated when the extracted value is undefined.', 'Renaming changes the local binding name. A default initializes that binding only when the extracted value is undefined.'],
  ['Spread syntax', 'Iterable or own properties → new container', [
    ['console.log([... [1, 2], 3].join(","));', '1,2,3', 'Array spread expands an iterable.'],
    ['console.log(({ ...{ x: 1 }, x: 2 }).x);', '2', 'Later properties overwrite earlier ones.'],
    ['const a = [1]; const b = [...a]; b.push(2); console.log(a.length);', '1', 'The new array has its own outer storage.'],
  ], 'Write mergeOptions(base, overrides) using object spread, with overrides taking precedence.', 'Does object spread preserve the prototype?', 'Shallow copy — a new outer container with shared nested references.', 'Array spread uses iteration. Object spread copies own enumerable properties into a new object, and nested references remain shared.'],
  ['Rest parameters and properties', 'Remaining arguments or properties → new collection', [
    ['function f(a, ...rest) { return rest.length; } console.log(f(1, 2, 3));', '2', 'Rest collects the remaining arguments into an array.'],
    ['const { a, ...rest } = { a: 1, b: 2 }; console.log(rest.b);', '2', 'Object rest collects remaining own enumerable properties.'],
    ['const [a, ...tail] = [1, 2, 3]; console.log(tail.join(","));', '2,3', 'Array rest collects the remaining iterable values.'],
  ], 'Write sum(...numbers) using a rest parameter.', 'How does rest differ from spread?', 'Rest parameter — an array collecting remaining function arguments.', 'Rest gathers values into a collection. Spread expands values or properties into a surrounding expression.'],
  ['Shallow and deep copying', 'New outer object → shared child or independent child', [
    ['const a = { n: { x: 1 } }; const b = { ...a }; b.n.x = 2; console.log(a.n.x);', '2', 'Both outer objects refer to the same nested object.'],
    ['const a = [1]; const b = [...a]; b[0] = 4; console.log(a[0]);', '1', 'Primitive array elements are copied as values.'],
    ['const a = { n: { x: 1 } }; const b = structuredClone(a); b.n.x = 3; console.log(a.n.x);', '1', 'The nested object is cloned.'],
  ], 'Implement deepClone(value) in the coding lab and test shared and circular references.', 'What makes a copy shallow?', 'Object identity — whether two references identify the same object.', 'A shallow copy duplicates the outer container. Nested object references still identify the original objects, so mutations through either reference are visible.'],
  ['References and mutation', 'Bindings → object identity → mutable properties', [
    ['const a = { x: 1 }; const b = a; b.x = 5; console.log(a.x);', '5', 'Both bindings refer to the same object.'],
    ['let a = [1]; let b = a; b = [2]; console.log(a[0]);', '1', 'Reassignment changes only the binding b.'],
    ['const a = { x: 1 }; a.x++; console.log(a.x);', '2', 'const prevents rebinding, not mutation.'],
  ], 'Write withName(user, name) that returns a new outer object without changing user.', 'Why can a const object change?', 'Mutation — changing an existing object rather than rebinding a variable.', 'A const binding cannot be reassigned. The object it references can still be mutated unless its properties are protected.'],
  ['structuredClone limitations', 'Supported data → structured clone algorithm → new graph', [
    ['const a = { x: 1 }; a.self = a; const b = structuredClone(a); console.log(b.self === b);', 'true', 'Circular references are preserved.'],
    ['const a = { n: {} }; a.other = a.n; const b = structuredClone(a); console.log(b.n === b.other);', 'true', 'Shared references are preserved within the clone.'],
    ['try { structuredClone({ f() {} }); } catch (e) { console.log(e.name); }', 'DataCloneError', 'Functions cannot be cloned by the algorithm.'],
  ], 'Implement deepClone in the coding lab. Compare its behavior for Date, Map, functions and prototypes with structuredClone.', 'Can structuredClone clone a function?', 'Structured clone algorithm — a host-supported algorithm for copying supported values.', 'It supports cycles and many built-in data types. Functions and weak collections cannot be cloned, and custom prototypes and property descriptors are not generally preserved.'],
  ['Map vs plain objects', 'Key identity → Map entry → stored value', [
    ['const m = new Map(); m.set("x", 4); console.log(m.get("x"));', '4', 'get retrieves the value for the key.'],
    ['const m = new Map(); m.set({}, 1); console.log(m.has({}));', 'false', 'Distinct objects have distinct identities.'],
    ['const m = new Map([["a", 1], ["a", 2]]); console.log(m.size);', '1', 'Setting the same key replaces its value.'],
  ], 'Write countWords(words) returning a Map of word frequencies.', 'Can an object be a Map key?', 'Key identity — object keys compare by identity.', 'Map supports keys of any value type and preserves insertion order. Plain object property keys are strings or symbols.'],
  ['Set and uniqueness', 'Values → equality check → unique entries', [
    ['console.log(new Set([1, 1, 2]).size);', '2', 'Repeated primitive values are deduplicated.'],
    ['const s = new Set([1]); s.add(1); console.log(s.size);', '1', 'Adding an existing value changes nothing.'],
    ['const s = new Set([{}, {}]); console.log(s.size);', '2', 'Different objects have different identities.'],
  ], 'Write uniqueValues(values) returning an array of unique values in insertion order.', 'Does Set compare objects by their contents?', 'SameValueZero — equality used for Set values and Map keys.', 'Set uses SameValueZero for primitives and identity for objects. Iteration follows insertion order.'],
  ['WeakMap and WeakSet', 'Eligible key → weak collection entry → lookup', [
    ['const k = {}; const m = new WeakMap([[k, 3]]); console.log(m.get(k));', '3', 'The same object identifies the key.'],
    ['const s = new WeakSet(); const k = {}; s.add(k); console.log(s.has(k));', 'true', 'The set recognizes the same object.'],
    ['const m = new WeakMap(); m.set({}, 1); console.log(m.size);', 'undefined', 'WeakMap has no size property.'],
  ], 'Write createPrivateStore() returning set/get methods backed by a WeakMap keyed by objects.', 'Why can’t a WeakMap be enumerated?', 'Weak reference — a reference that does not by itself keep a key alive.', 'Weak collections allow eligible keys to be collected when otherwise unreachable. Their contents are not enumerable, so collection timing is not observable through iteration.'],
  ['ES Modules and CommonJS', 'Resolve module → evaluate once per cache identity → reuse exports', [
    ['// counter.mjs\nexport const value = 2;\n// main.mjs\nimport { value } from "./counter.mjs";\nconsole.log(value);', '2', 'A named import refers to the exported binding.'],
    ['// math.cjs\nmodule.exports = { sum: (a, b) => a + b };\n// main.cjs\nconst math = require("./math.cjs"); console.log(math.sum(2, 3));', '5', 'require returns module.exports.'],
    ['// value.mjs\nexport default 7;\n// main.mjs\nimport n from "./value.mjs"; console.log(n);', '7', 'A default import may use a local name.'],
  ], 'Write a named export for a sum function and a default export for a formatter in two module files.', 'How is a named import different from a default import?', 'Module cache — a host mechanism for reusing a loaded module instance.', 'ES modules expose live bindings through import and export. CommonJS exposes module.exports through require. Caching depends on the host and resolved module identity.'],
];

export const jsLessons: JsLesson[] = rows.map(([title, flow, predictions, exercise, recall, vocabulary, model]) => ({
  title, flow, predictions: predictions.map(([code, answer, explanation]) => ({ code, answer, explanation })),
  exercise, recall, vocabulary, model,
}));

export const lessonApplications: [scenario: string, brokenCode: string, fixHint: string][] = [
  ['Extract id and name from a user API response before rendering a profile.', 'const { user: name } = { user: { name: "Ada" } };\nconsole.log(name.toUpperCase());', 'The binding contains an object. Destructure its name property.'],
  ['Read a city from an address returned by a profile service.', 'const { address: { city } } = {};', 'Provide a default for address or handle its absence.'],
  ['Give a missing preference a default while preserving an explicit null.', 'const { theme = "light" } = { theme: null };\nconsole.log(theme);', 'Decide whether null should also use the default. Use nullish coalescing if so.'],
  ['Merge application defaults with a user’s display preferences.', 'const options = { ...{ theme: "dark" }, ...{ theme: "light" } };', 'Check which object should take precedence.'],
  ['Collect a variable number of prices before calculating a total.', 'function total(...prices) { return prices + 1; }', 'Reduce the array of prices with an initial accumulator.'],
  ['Update one nested setting in React state without mutating previous state.', 'const old = { settings: { dark: false } };\nconst next = { ...old }; next.settings.dark = true;', 'Copy the nested settings object as well.'],
  ['Create a new user record when a form changes a name.', 'const old = { name: "Ada" };\nconst next = old; next.name = "Lin";', 'Create a new outer object before assigning the name.'],
  ['Clone supported data before editing a nested document locally.', 'const data = { save() {} };\nconst copy = structuredClone(data);', 'Functions are not supported by structuredClone. Separate behavior from data.'],
  ['Count incoming events by type with a Map.', 'const counts = new Map();\ncounts.set("click", counts.get("click") + 1);', 'An absent key returns undefined. Supply a zero fallback.'],
  ['Deduplicate selected item IDs while retaining insertion order.', 'const ids = new Set([1, 1, 2]);\nconsole.log(ids.length);', 'Set exposes size. Spread it to get an array.'],
  ['Associate metadata with DOM nodes without retaining them through the collection.', 'const data = new WeakMap();\ndata.set("id", 3);', 'Use an object or an eligible non-registered symbol as the key.'],
  ['Share a formatter between a UI module and a Node.js utility. Compare named and default exports with CommonJS module.exports.', 'export const format = x => String(x);\n// In another module:\n// import format from "./format.js";', 'A named export requires braces in the import.'],
];
