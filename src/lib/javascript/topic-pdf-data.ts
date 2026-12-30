import type { DeepUnit } from '../../data/javascript/deep/types';
import type { JsTopic } from '../../data/javascript/topics';
import { contextNotes } from '../../data/javascript/deep/context-notes';
import { assignmentDetails } from '../../data/javascript/deep/assignment-details';
import { exercises } from '../../data/javascript/exercises';
import { assessmentKind } from '../../data/javascript/deep/types';

export type PdfBlock = { kind: 'heading' | 'text' | 'code'; text: string };
export interface TopicDocument { title: string; blocks: PdfBlock[] }

const heading = (text: string): PdfBlock => ({ kind: 'heading', text });
const text = (value: string): PdfBlock => ({ kind: 'text', text: value });
const code = (value: string): PdfBlock => ({ kind: 'code', text: value });

/** Practice answers are deliberately excluded from the downloadable worksheet. */
export function unitDocument(unit: DeepUnit): TopicDocument {
  const blocks: PdfBlock[] = [
    heading('Concept foundation'), ...unit.foundation.map(text),
    heading('Execution diagram'), code(unit.diagram),
  ];
  if (unit.id === 'execution-context') {
    blocks.push(heading('Execution environments in detail'));
    for (const note of contextNotes) {
      blocks.push(heading(note.title), text(note.text));
      if (note.code) blocks.push(code(note.code), text(`Output · ${note.output}\n${note.why}`));
    }
  }
  blocks.push(heading('Worked examples'));
  for (const [kind, source, output, explanation] of unit.examples) {
    blocks.push(heading(kind), code(source), text(`Output · ${output}\n${explanation}`));
  }
  if (unit.environmentExamples?.length) {
    blocks.push(heading('Environment examples'));
    for (const [title, environment, source, explanation] of unit.environmentExamples) {
      blocks.push(heading(title + ' · ' + environment), code(source), text(explanation));
    }
  }
  blocks.push(heading('Interview vocabulary'));
  for (const [term, definition] of unit.terms) blocks.push(text(`${term} · ${definition}`));
  blocks.push(text(`Distinction · ${unit.distinction}`), text(`Terminology correction · ${unit.misuse}`),
    heading('Interview explanations'), text(`30 seconds · ${unit.answer30}`), text(`60 seconds · ${unit.answer60}`));
  if (unit.answerAdvanced) blocks.push(text(`Advanced follow-up · ${unit.answerAdvanced}`));
  blocks.push(heading('Output prediction practice'), text('Write the output and explain your reasoning before reviewing the answer in the lab.'));
  unit.predictions.forEach(([source], i) => blocks.push(text(`${i + 1}. ${unit.predictionLevels?.[i] ?? 'Prediction'}`), code(source)));
  blocks.push(heading('Debugging practice'), text('Identify the bug, explain the mechanism, correct the code and test your correction.'));
  unit.bugs.forEach(([source], i) => blocks.push(text(`Exercise ${i + 1}`), code(source)));
  blocks.push(heading('Coding assignments'));
  unit.assignments.forEach((id, i) => {
    const exercise = exercises.find((item) => item.id === id);
    const details = assignmentDetails[id];
    if (!exercise || !details) return;
    const [level, input, output, constraints, edge] = details;
    blocks.push(heading(`${i + 1}. ${exercise.title} · ${level}`), text(exercise.task),
      text(`Input · ${input}\nExpected output · ${output}\nConstraints · ${constraints}\nEdge case · ${edge}`),
      text(`Checks · ${exercise.checks.join('; ')}`), text(`Hint · ${exercise.hint}`));
  });
  blocks.push(heading('Recall and interview practice'));
  unit.assessment.forEach(([prompt], i) => blocks.push(text(`${i + 1}. ${assessmentKind(i)} · ${prompt}`)));
  blocks.push(text('Practice answers are available in the lab after your attempt.'));
  return { title: unit.title, blocks };
}

export function overviewDocument(topic: JsTopic): TopicDocument {
  return { title: topic.title, blocks: [
    heading('Roadmap overview'), text(topic.explanation), heading('Execution diagram'), code(topic.flow),
    heading('Example'), code(topic.example), heading('Interview vocabulary'), text(topic.term),
    heading('Interview practice'), text(topic.question),
  ] };
}
