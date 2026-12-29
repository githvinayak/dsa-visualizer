export const interviewQuestions = [
  { type: 'Multiple choice', prompt: 'Which operation creates a shallow copy of an array?', options: ['[...arr]', 'arr', 'arr.push(1)'], answer: '[...arr]', explanation: 'Array spread creates a new outer array while retaining nested references.' },
  { type: 'Predict output', prompt: 'const x = { n: {} }; const y = { ...x }; console.log(x.n === y.n);', options: ['true', 'false', 'ReferenceError'], answer: 'true', explanation: 'Both properties refer to the same nested object.' },
  { type: 'Find the bug', prompt: 'function sum(...xs) { return xs.reduce((a,b) => a+b); } What fails for sum()?', options: ['reduce needs an initial value for an empty array', 'Rest arguments are not arrays', 'Addition is invalid'], answer: 'reduce needs an initial value for an empty array', explanation: 'Without an initial accumulator, reduce throws on an empty array. Supply 0.' },
  { type: 'Explain the concept', prompt: 'Why can a closure access a variable after its outer function returns?', terms: ['lexical', 'binding', 'environment'], explanation: 'The returned function retains access to its lexical environment and its bindings.' },
  { type: 'Write code', prompt: 'Implement flatten with depth in the coding lab, then run its checks.', exercise: 'flatten', explanation: 'Recurse only into arrays while depth is positive and preserve other values.' },
] as const;
