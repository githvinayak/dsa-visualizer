/** Input contracts and boundaries for the current module's implementation tasks. */
export const assignmentDetails: Record<string, [level: string, input: string, output: string, constraints: string, edge: string]> = {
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
  modules: ['Beginner', 'Two module files exporting sum and a default formatter.', 'A named sum(a,b) and default format(name) returning Hello, name.', 'Place each export in its own .mjs file and import them from main.mjs. Check with Node.js.', 'Import the default under a different local name.'],
  'module-cache': ['Intermediate', 'A factory(key) function.', 'A load(key) function caching each result.', 'Cache undefined values too. Different keys are independent.', 'Repeated loads of an undefined export.'],
  'module-cycle': ['Advanced', 'An object mapping IDs to factories(module, requireModule).', 'A loader returning module.exports.', 'Cache before executing a factory. Remove failed loads and throw for unknown IDs.', 'A cycle must observe the partially initialized exports object.'],
};
