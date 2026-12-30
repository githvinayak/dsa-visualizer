export type Example = [kind: string, code: string, output: string, explanation: string];
export type PredictionCase = [code: string, output: string, steps: string[]];
export type BugCase = [code: string, symptom: string, mechanism: string, correction: string];
export type Term = [term: string, definition: string];
export type AssessmentCategory =
  | 'Conceptual understanding'
  | 'Technical terminology'
  | 'Output prediction'
  | 'Implementation'
  | 'Debugging'
  | 'Interview communication';

export interface DeepUnit {
  id: string;
  title: string;
  foundation: string[];
  diagram: string;
  examples: Example[];
  terms: Term[];
  distinction: string;
  misuse: string;
  answer30: string;
  answer60: string;
  answerAdvanced?: string;
  predictionLevels?: string[];
  requireReasoning?: boolean;
  dependencies?: number[];
  related?: number[];
  environmentExamples?: [title: string, environment: string, code: string, explanation: string][];
  reasoningTerms?: string[][];
  bugAssignments?: string[];
  predictions: PredictionCase[];
  bugs: BugCase[];
  assignments: string[];
  /** Distinct prompts for the six interview-readiness competencies. */
  assessment: [prompt: string, model: string, terms: string[], category?: AssessmentCategory][];
}

export const assessmentKinds: AssessmentCategory[] = [
  'Conceptual understanding',
  'Technical terminology',
  'Output prediction',
  'Implementation',
  'Debugging',
  'Interview communication',
];

export function assessmentKind(index: number): AssessmentCategory {
  return assessmentKinds[index] ?? 'Interview communication';
}
