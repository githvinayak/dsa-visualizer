export interface JsExercise {
  id: string;
  title: string;
  signature: string;
  task: string;
  checks: string[];
  hint: string;
  manual?: boolean;
}

export const exercises: JsExercise[] = [
  { id: 'label', title: 'Destructure a user', signature: 'function getUserLabel(user)', task: 'Return name#id using object destructuring.', checks: ['{name: "Ada", id: 7} → Ada#7', '{name: "Lin", id: 0} → Lin#0'], hint: 'Extract name and id in the parameter or function body.' },
  { id: 'city', title: 'Nested binding', signature: 'function getCity(user)', task: 'Return address.city from the supplied user.', checks: ['{address: {city: "Paris"}} → Paris', '{address: {city: "Rome"}} → Rome'], hint: 'Nest a binding pattern inside address.' },
  { id: 'role', title: 'Default and rename', signature: 'function getRole(user)', task: 'Return role, defaulting to reader when undefined. Preserve null.', checks: ['{} → reader', '{role: null} → null', '{role: "admin"} → admin'], hint: 'A binding default applies only to undefined.' },
  { id: 'merge', title: 'Merge options', signature: 'function mergeOptions(base, overrides)', task: 'Return a new object with overrides taking precedence.', checks: ['{a: 1}, {a: 2} → {a: 2}', '{a: 1}, {b: 2} → {a: 1, b: 2}'], hint: 'Spread base first and overrides second.' },
  { id: 'sum', title: 'Sum rest arguments', signature: 'function sum(...numbers)', task: 'Return the sum of all numeric arguments, or zero for no arguments.', checks: ['sum(1, 2, 3) → 6', 'sum() → 0'], hint: 'Rest arguments form an array.' },
  { id: 'name', title: 'Immutable update', signature: 'function withName(user, name)', task: 'Return a new outer object with the new name. Leave the original unchanged.', checks: ['Update a name without changing the original', 'Preserve other properties'], hint: 'Spread creates a new outer object.' },
  { id: 'clone', title: 'Deep Clone', signature: 'function deepClone(value)', task: 'Clone primitives, arrays, nested objects and Dates. Preserve cycles and shared references. Explore limitations with functions, symbols, Maps, Sets, descriptors, prototypes and weak collections.', checks: ['Primitive and Date values', 'Nested arrays and objects are independent', 'Circular and shared references are preserved'], hint: 'Track already visited objects with a WeakMap before recursing.' },
  { id: 'counts', title: 'Word frequencies', signature: 'function countWords(words)', task: 'Return a Map from each word to its count.', checks: ['["a", "b", "a"] → a:2, b:1', '[] → empty Map'], hint: 'Use get with a zero fallback, then set.' },
  { id: 'unique', title: 'Unique values', signature: 'function uniqueValues(values)', task: 'Return unique values as an array in insertion order.', checks: ['[2, 1, 2] → [2, 1]', '[] → []'], hint: 'A Set preserves insertion order.' },
  { id: 'store', title: 'Private store', signature: 'function createPrivateStore()', task: 'Return set(key, value) and get(key) methods backed by a WeakMap with object keys.', checks: ['Store and retrieve an object key', 'A different object is a different key'], hint: 'Keep the WeakMap in the closure.' },
  { id: 'modules', title: 'Module exports', signature: 'function moduleExample()', task: 'In a separate practice file, write a named sum export and a default formatter export. For this check, return an object containing sum and format functions with the same behavior.', checks: ['sum(2, 3) → 5', 'format("Ada") → Hello, Ada'], hint: 'Use export for named bindings and export default for the default binding in a module file.' },
  { id: 'curry', title: 'Currying', signature: 'function curry(fn)', task: 'Collect arguments until fn.length is reached. Support chained calls and batches of arguments.', checks: ['curry(add)(2)(3) → 5', 'curry(add3)(1)(2, 3) → 6', 'Reuse a partial application'], hint: 'Capture collected arguments in a closure.' },
  { id: 'compose', title: 'Compose', signature: 'function compose(...fns)', task: 'Compose functions right to left. With no functions, return the identity function.', checks: ['compose(double, increment)(3) → 8', 'compose()(5) → 5', 'Three functions run right to left'], hint: 'Apply the functions from the last index to the first.' },
  { id: 'flatten', title: 'Flatten', signature: 'function flatten(arr, depth = Infinity)', task: 'Flatten nested arrays to the requested nonnegative depth. Preserve non-array values.', checks: ['[1, [2, [3]]], depth 1 → [1, 2, [3]]', '[] → []', '[1, [2, [3]]] → [1, 2, 3]'], hint: 'Only recurse into arrays while depth remains positive.' },
  { id: 'debounce', title: 'Debounce', signature: 'function debounce(fn, delay)', task: 'Delay execution until calls stop. Preserve this and arguments, and expose cancel().', checks: ['Call twice within delay and observe one trailing call', 'Cancel before the delay and observe no call', 'Invoke as a method and verify this and the latest arguments'], hint: 'Clear the previous timer on every call.', manual: true },
  { id: 'throttle', title: 'Throttle', signature: 'function throttle(fn, wait, options = {})', task: 'Limit invocation frequency with configurable leading and trailing calls. Preserve receiver and arguments.', checks: ['Rapid calls invoke at most once per interval', 'Test leading false and trailing false separately', 'Check receiver and latest trailing arguments'], hint: 'Track the last invocation time and pending timer.', manual: true },
  { id: 'retry', title: 'Retry with backoff', signature: 'async function retry(fn, options = {})', task: 'Retry failures with a maximum retry count, initial delay, exponential backoff, optional cap and jitter. Propagate the final error.', checks: ['Fail twice then succeed on the third attempt', 'Exhaust retries and inspect the final error', 'Record delays with and without a cap'], hint: 'Retry only operations safe to repeat. A failed response can still have changed remote state.', manual: true },
  { id: 'ttl', title: 'Memoize with TTL', signature: 'function memoize(fn, ttl)', task: 'Cache by arguments, expire entries after ttl, expose hit/miss visibility and invalidation.', checks: ['Repeat arguments before expiry and count calls', 'Wait beyond TTL and verify recomputation', 'Invalidate and test multiple arguments'], hint: 'JSON.stringify loses distinctions for some values and cannot serialize cycles.', manual: true },
];

export const drillIds = ['debounce', 'throttle', 'retry', 'ttl'];
export const labIds = ['clone', 'curry', 'compose', 'flatten'];
