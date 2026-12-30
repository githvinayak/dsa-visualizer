import { jsTopics } from '../topics';
import { executionContext } from '../deep/execution-context';
import { copying } from '../deep/copying';
import { modules } from '../deep/modules';
import { collections } from '../deep/collections';
import type { DeepUnit } from '../deep/types';
import type { TopicSpec } from './types';
import { runtimeTopics } from './runtime';
import { objectTopics } from './objects';
import { asyncTopics } from './async';
import { functionTopics } from './functions';
import { eventTopics } from './events';
import { lifecycleTopics } from './lifecycle';
import { languageTopics } from './language';
import { enrichExisting, topicAdditions } from './supplements';
import { vocabulary } from './vocabulary';
import { additionalWorked, introductoryWorked } from './worked';
import { practicalExamples } from './practical';

const specs = [...runtimeTopics, ...objectTopics, ...asyncTopics, ...functionTopics,
  ...eventTopics, ...lifecycleTopics, ...languageTopics];

// Implementation is optional when code would teach a misleading model.
// Conceptual topics use prediction and diagnosis instead of artificial simulators.
const topicAssignments: Record<number, string[]> = {
  0: [],
  1: [],
  2: [],
  3: ['lesson-3', 'context-counter'],
  4: [],
  5: [],
  6: ['lesson-6', 'lesson-18'],
  7: ['lesson-7'],
  8: [],
  9: [],
  10: ['lesson-10', 'lesson-11'],
  11: ['lesson-11', 'lesson-8'],
  12: ['lesson-12'],
  13: ['lesson-13', 'compose'],
  14: ['event-delegate'],
  15: ['event-propagation'],
  16: ['lesson-16', 'debounce', 'throttle'],
  17: ['lesson-17', 'copy-update', 'clone'],
  18: ['lesson-18', 'lesson-6'],
  19: ['lesson-19', 'curry'],
  20: ['lesson-20', 'ttl'],
  21: [],
  22: [],
  23: ['module-cache-observe', 'module-cycle-observe'],
  24: ['lesson-24', 'counts', 'unique'],
  25: ['lesson-25'],
  26: ['lesson-26', 'retry'],
  27: ['lesson-27'],
};

function fromSpec(spec: TopicSpec): DeepUnit {
  const title = jsTopics[spec.index].title;
  const predictions = spec.experiments.flatMap(([, , , , code, out, why, code2, out2, why2]) => [
    [code, out, [why]], [code2, out2, [why2]],
  ] as DeepUnit['predictions']);
  const firstPrediction = predictions[0];
  const firstBug = spec.diagnoses[0];
  const firstTerm = vocabulary[spec.index][0];
  const implementation = topicAssignments[spec.index]?.[0];
  const assessment: DeepUnit['assessment'] = [
    [
      `Explain the central mechanism behind ${title}. What rules determine its behavior, and what common misconception should an interviewer expect you to correct?`,
      `${spec.foundation.join(' ')} ${spec.questions[0][1]}`,
      [],
      'Conceptual understanding',
    ],
    [
      `Define ${firstTerm[0]} accurately and distinguish it from a related JavaScript concept.`,
      `${firstTerm[1]} ${spec.questions[1][1]}`,
      [],
      'Technical terminology',
    ],
    [
      `Predict the exact output, then trace the relevant steps: ${firstPrediction[0]}`,
      `Expected output: ${firstPrediction[1]}. ${firstPrediction[2].join(' ')}`,
      [],
      'Output prediction',
    ],
    [
      implementation
        ? `Implement a solution for the ${title} topic using the related coding task “${implementation}”. Explain the invariants and test at least one boundary case.`
        : `Create a minimal JavaScript example that demonstrates ${title}. Explain why a hand-built simulator would or would not represent the real language or host behavior.`,
      implementation
        ? `Use the dedicated implementation task “${implementation}”. A valid solution must work for normal and boundary inputs; explain the invariant rather than copying a memorized pattern.`
        : `Use a real JavaScript example and explain the actual runtime or host mechanism. Do not replace it with an invented runtime simulator.`,
      [],
      'Implementation',
    ],
    [
      `Diagnose this failure: ${firstBug[0]} Identify the symptom, explain the cause, and give a correction.`,
      `${firstBug[1]}. ${firstBug[2]} ${firstBug[3]}`,
      [],
      'Debugging',
    ],
    [
      `Give a concise interview answer for ${title}. Explain the mechanism, use precise terminology, and include one practical consequence or trade-off.`,
      `${spec.foundation.join(' ')} ${spec.questions[0][1]}`,
      [],
      'Interview communication',
    ],
  ];
  const levels = predictions.map((_, i) => i < 3 ? 'Beginner' : i < 7 ? 'Intermediate' : 'Advanced');
  return {
    id: 'topic-' + spec.index, title,
    foundation: [...spec.foundation, ...(topicAdditions[spec.index]?.foundation ?? [])],
    diagram: spec.diagram, examples: [
      ...spec.experiments.map(([name, code, out, explanation], i) => [
        (i < 3 ? 'Beginner · ' : 'Intermediate · ') + name, code, out, explanation,
      ] as DeepUnit['examples'][number]),
      ...additionalWorked(spec.index).filter((_, i) => i !== 3 && i !== 4),
      ...practicalExamples(spec.index),
      ...(topicAdditions[spec.index]?.examples ?? []),
    ],
    terms: vocabulary[spec.index],
    distinction: spec.questions[1][1], misuse: spec.diagnoses[0][3],
    answer30: spec.foundation[0], answer60: spec.foundation.join(' '),
    predictions, predictionLevels: levels, requireReasoning: true, bugs: spec.diagnoses,
    assignments: topicAssignments[spec.index] ?? [],
    assessment, dependencies: spec.dependencies, related: spec.related,
    environmentExamples: topicAdditions[spec.index]?.environmentExamples,
  };
}

const byIndex = new Map(specs.map((spec) => [spec.index, fromSpec(spec)]));
byIndex.set(0, {
  ...executionContext,
  assignments: topicAssignments[0],
  assessment: [
    [
      'Explain what an execution context tracks and how it relates to the call stack and lexical environments.',
      'An execution context tracks the state needed to evaluate code. The stack tracks active contexts; environment records hold bindings and outer links support lexical lookup.',
      [],
      'Conceptual understanding',
    ],
    [
      'Define an environment record and distinguish it from an execution context.',
      'An environment record holds bindings and operations for resolving identifiers. An execution context tracks evaluation state and refers to the relevant environments.',
      [],
      'Technical terminology',
    ],
    [
      'Predict the output and trace the context transitions: ' + executionContext.predictions[0][0],
      'Expected output: ' + executionContext.predictions[0][1] + '. ' + executionContext.predictions[0][2].join(' '),
      [],
      'Output prediction',
    ],
    [
      'Why is a hand-built execution-context simulator not a valid implementation test for JavaScript? Give a real JavaScript example that demonstrates an observable context rule.',
      'Execution contexts are specification mechanisms, not user-constructible JavaScript objects. Demonstrate an observable rule such as separate function-call bindings, stack unwinding, or declaration initialization in real JavaScript; do not invent a runtime simulator.',
      [],
      'Implementation',
    ],
    [
      'Diagnose this context bug: ' + executionContext.bugs[0][0],
      executionContext.bugs[0][1] + '. ' + executionContext.bugs[0][2] + ' ' + executionContext.bugs[0][3],
      [],
      'Debugging',
    ],
    [
      'Explain execution contexts in an interview, including declaration setup, lexical lookup, stack behavior and closure lifetime.',
      executionContext.answer30,
      [],
      'Interview communication',
    ],
  ],
  dependencies: [],
  related: [1, 2, 3, 4, 5],
  requireReasoning: true,
});
function extendWorked(unit: DeepUnit, index: number): DeepUnit {
  return { ...unit, examples: [...unit.examples, ...introductoryWorked(index), ...additionalWorked(index)] };
}
byIndex.set(17, extendWorked(enrichExisting(copying, 17, [3, 21, 22], [7, 24], 'copy-update'), 17));
byIndex.set(23, extendWorked(enrichExisting(modules, 23, [4, 5, 10], [11, 27], 'real Node.js module cache and cycle observation'), 23));
byIndex.set(24, extendWorked(enrichExisting(collections, 24, [7, 17], [20, 21, 25], 'store'), 24));

export const curriculumUnits: DeepUnit[] = jsTopics.map((_, i) => {
  const unit = byIndex.get(i);
  if (!unit) throw new Error('Missing JavaScript lesson ' + i);
  return unit;
});
