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

// Each set combines the topic's own implementation with prerequisites and applications.
const linkedTasks: Record<number, string[]> = {
  1: ['context-trace','lesson-2','lesson-8','lesson-26'],
  2: ['lesson-4','lesson-5','context-bindings','lesson-27'],
  3: ['lesson-5','lesson-19','lesson-20','lesson-16'],
  4: ['lesson-2','lesson-5','role','lesson-17'],
  5: ['lesson-4','lesson-3','context-resolve','lesson-19'],
  6: ['lesson-12','lesson-18','lesson-7','lesson-16'],
  7: ['lesson-6','lesson-17','lesson-24','store'],
  8: ['lesson-9','lesson-11','debounce','retry'],
  9: ['lesson-8','lesson-10','lesson-11','context-trace'],
  10: ['lesson-11','lesson-26','retry','lesson-9'],
  11: ['lesson-10','retry','lesson-16','lesson-26'],
  12: ['lesson-13','lesson-6','sum','lesson-19'],
  13: ['lesson-12','compose','flatten','lesson-19'],
  14: ['lesson-15','lesson-12','lesson-16','lesson-24'],
  15: ['lesson-14','lesson-9','lesson-16','lesson-12'],
  16: ['debounce','throttle','lesson-3','lesson-11'],
  18: ['lesson-6','lesson-12','lesson-19','compose'],
  19: ['curry','lesson-13','lesson-3','lesson-20'],
  20: ['module-cache','ttl','lesson-22','lesson-3'],
  21: ['lesson-22','store','lesson-24','clone'],
  22: ['ttl','lesson-21','debounce','lesson-20'],
  25: ['flatten','lesson-24','lesson-13','lesson-21'],
  26: ['retry','lesson-10','lesson-11','lesson-1'],
  27: ['lesson-26','lesson-17','lesson-2','lesson-7'],
};

function fromSpec(spec: TopicSpec): DeepUnit {
  const title = jsTopics[spec.index].title;
  const predictions = spec.experiments.flatMap(([, , , , code, out, why, code2, out2, why2]) => [
    [code, out, [why]], [code2, out2, [why2]],
  ] as DeepUnit['predictions']);
  const assessment: DeepUnit['assessment'] = [
    ...spec.questions.map(([q, a]) => [q, a, []] as DeepUnit['assessment'][number]),
    ...spec.diagnoses.map(([code, symptom, mechanism, fix]) => [
      'Diagnose this scenario: ' + code, symptom + '. ' + mechanism + ' ' + fix, [],
    ] as DeepUnit['assessment'][number]),
    ...spec.experiments.slice(0, 3).map(([name, code, , explanation]) => [
      'Explain the mechanism in the ' + name.toLowerCase() + ' example: ' + code, explanation, [],
    ] as DeepUnit['assessment'][number]),
    ...practicalExamples(spec.index).map(([name, code, , explanation]) => [
      'Explain the design and trade-offs in ' + name + ': ' + code, explanation, [],
    ] as DeepUnit['assessment'][number]),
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
    assignments: ['lesson-' + spec.index, ...linkedTasks[spec.index]],
    assessment, dependencies: spec.dependencies, related: spec.related,
    environmentExamples: topicAdditions[spec.index]?.environmentExamples,
  };
}

const byIndex = new Map(specs.map((spec) => [spec.index, fromSpec(spec)]));
byIndex.set(0, { ...executionContext, dependencies: [], related: [1, 2, 3, 4, 5], requireReasoning: true });
function extendWorked(unit: DeepUnit, index: number): DeepUnit {
  return { ...unit, examples: [...unit.examples, ...introductoryWorked(index), ...additionalWorked(index), ...practicalExamples(index)] };
}
byIndex.set(17, extendWorked(enrichExisting(copying, 17, [3, 21, 22], [7, 24], 'copy-update'), 17));
byIndex.set(23, extendWorked(enrichExisting(modules, 23, [4, 5, 10], [11, 27], 'module-cache'), 23));
byIndex.set(24, extendWorked(enrichExisting(collections, 24, [7, 17], [20, 21, 25], 'store'), 24));

export const curriculumUnits: DeepUnit[] = jsTopics.map((_, i) => {
  const unit = byIndex.get(i);
  if (!unit) throw new Error('Missing JavaScript lesson ' + i);
  return unit;
});
