import { topicTasks } from '../curriculum/tasks';

/** Input contracts and boundaries for the current module's implementation tasks. */
export const assignmentDetails: Record<string, [level: string, input: string, output: string, constraints: string, edge: string]> = {
  ...Object.fromEntries(topicTasks.map(([index, , , task, checks]) => [
    'lesson-' + index, ['Progressive practice', 'See the function contract below.', task,
      'Preserve inputs unless the contract explicitly requires mutation.', checks[checks.length - 1]],
  ])) as Record<string, [string, string, string, string, string]>,
  curry: ['Intermediate', 'A function with a declared arity.', 'A function collecting arguments across calls.', 'Support batched arguments up to the declared arity.', 'Reuse a partial application.'],
  compose: ['Intermediate', 'Unary functions.', 'A right-to-left composed function.', 'Return identity for no functions.', 'Check the order of three functions.'],
  flatten: ['Intermediate', 'An array and optional depth.', 'A new flattened array.', 'Only descend into arrays to the requested depth.', 'Empty arrays and depth zero.'],
  'event-delegate': ['Intermediate', 'A mounted list element and an item-selection callback.', 'A single delegated listener that selects nested and dynamically added list items.', 'Use the closest matching li and verify list containment. Return exact listener cleanup.', 'A nested span target, an outside target and a dynamically appended item.'],
  'event-propagation': ['Intermediate', 'A DOM root with nested target and parent elements.', 'A phase trace with target, currentTarget and eventPhase.', 'Register native capture and bubble listeners. Keep propagation control separate from default cancellation.', 'Compare stopPropagation and preventDefault on a cancelable event.'],
  debounce: ['Advanced', 'A callback and delay.', 'A trailing wrapper with cancel.', 'Preserve receiver and latest arguments.', 'Cancel before the deadline.'],
  throttle: ['Advanced', 'A callback, interval and options.', 'A rate-limited wrapper.', 'Support leading and trailing policies.', 'Test both policies independently.'],
  retry: ['Advanced', 'An async operation and retry options.', 'The result or final rejection.', 'Bound retries and delay.', 'An exhausted operation propagates its error.'],
  ttl: ['Advanced', 'A function and time to live.', 'A cache wrapper with invalidation.', 'Expire entries after the configured lifetime.', 'Recompute after expiration.'],
  label: ['Beginner', 'A user object with name and id.', 'A string in name#id form.', 'Read fields with destructuring. Do not mutate the user.', 'An id of zero must be retained.'],
  city: ['Intermediate', 'A user with address.city.', 'The city string.', 'Use nested destructuring. The input has an address object.', 'A city may be an empty string.'],
  role: ['Intermediate', 'An object with an optional role.', 'The role, or reader for undefined.', 'Preserve null and other supplied values. Use a renamed binding and default.', 'Missing, undefined and null have distinct cases.'],
  merge: ['Beginner', 'Two plain options objects.', 'A new object with overrides taking precedence.', 'Do not mutate either input. Copy own enumerable properties.', 'An empty override object leaves defaults intact.'],
  sum: ['Intermediate', 'Zero or more numbers.', 'Their numeric sum.', 'Use a rest parameter. Return zero for no arguments.', 'Negative values and an empty argument list.'],
  'spread-pick': ['Advanced', 'A plain user object.', 'A new object without the password property.', 'Use object rest. Preserve other own enumerable properties.', 'The password may be absent.'],
  clone: ['Advanced', 'Primitives, arrays, plain objects and Date values forming a graph.', 'An independent graph with cycles and shared references preserved.', 'Handle only the specified data types. Define behavior for unsupported types separately.', 'A self-cycle and two references to one child.'],
  name: ['Beginner', 'A user object and a new name.', 'A new user object.', 'Preserve other fields and do not mutate the original.', 'A user with additional fields.'],
  'copy-update': ['Intermediate', 'State with settings and a theme value.', 'New root and settings objects with the changed theme.', 'Preserve unrelated fields and leave the old state unchanged.', 'Other settings must survive the update.'],
  counts: ['Beginner', 'An array of strings.', 'A Map from each string to its count.', 'Preserve first-seen key order.', 'Empty input and repeated words.'],
  unique: ['Intermediate', 'An array of values.', 'An array of unique values in insertion order.', 'Use Set equality. Do not mutate the input.', 'Two distinct objects with equal contents remain distinct.'],
  store: ['Advanced', 'No arguments to createPrivateStore; set/get receive object keys.', 'An object exposing set and get methods.', 'Keep storage in a closure backed by WeakMap.', 'A distinct object key must miss.'],
  'module-cache-observe': ['Intermediate', 'Node.js CommonJS files with a resolved module filename.', 'Two require calls return the same cached exports object after one evaluation.', 'Observe require.cache and compare exports by strict identity.', 'Require the same file twice, then compare a second resolved filename.'],
  'module-cycle-observe': ['Advanced', 'Two actual CommonJS files that require each other.', 'A partially initialized exports object is observed during evaluation.', 'Assign exports before the nested require and explain evaluation order.', 'Move the export assignment after the nested require and compare.'],
  modules: ['Beginner', 'Two module files exporting sum and a default formatter.', 'A named sum(a,b) and default format(name) returning Hello, name.', 'Place each export in its own .mjs file and import them from main.mjs. Check with Node.js.', 'Import the default under a different local name.'],
};
