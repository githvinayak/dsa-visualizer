# JavaScript interview curriculum

The roadmap contains 28 topics, ordered by interview value rather than by
language-specification completeness. Priority 1 topics are core screening and
technical-interview material; Priority 2 topics support common follow-ups;
Priority 3 topics provide engineering context and should not displace core
practice.

## Learning standard

Every topic must teach the mechanism accurately and connect it to a question,
code-reading task, debugging scenario or practical engineering decision.
Do not add content merely to satisfy a count.

- Explain only language behavior that is useful for understanding, predicting,
  implementing or debugging JavaScript. Label browser, Node.js and framework
  behavior separately from ECMAScript behavior.
- Worked examples must test the topic's stated mechanism. Remove examples that
  only happen to use the same syntax.
- Predictions require both an output and an explanation of the execution steps.
- Debugging asks learners to identify the symptom, explain the mechanism and
  propose a correction. Do not force a code implementation for conceptual
  subjects such as garbage collection or event-loop scheduling.
- Implementation tasks are optional per topic. Include them only when writing
  code demonstrates the actual concept; task count is determined by topic
  value and available meaningful variations, not a fixed quota.
- Assessments should cover conceptual understanding, terminology, prediction,
  implementation where appropriate, debugging and clear interview explanation.
  Completion is not evidence of mastery.
- Link prerequisites and related topics only where the dependency is real.
  Use cross-topic scenarios to test transfer, not to pad a topic's task count.

## Priority and scope

Keep Priority 1 topics central: execution context, call stack, hoisting,
closures, scope, `this`, prototypes, event loop, promises, async/await,
debounce/throttle, copying, call/apply/bind, currying/memoization and error
handling.

Priority 2 covers lexical environments, callbacks and higher-order functions,
event propagation/delegation, collections, iterators/generators, modules and
strict mode. Priority 3 covers
garbage collection and memory-retention diagnosis. Destructuring, spread/rest,
default parameters, object/array methods, property descriptors, coercion,
equality, optional chaining and nullish coalescing belong inside relevant
lessons rather than oversized standalone modules.

## Validation

Run `npm run check:curriculum`, `npm run check:js-learning`,
`npm run typecheck` and `npm run build`. Add runtime-specific examples only
when the runtime changes the behavior being taught.
