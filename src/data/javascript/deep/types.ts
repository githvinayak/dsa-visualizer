export type Example = [kind: string, code: string, output: string, explanation: string];
export type PredictionCase = [code: string, output: string, steps: string[]];
export type BugCase = [code: string, symptom: string, mechanism: string, correction: string];
export type Term = [term: string, definition: string];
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
  /** Five recall, five interview, three mechanism and two application prompts, in that order. */
  assessment: [prompt: string, model: string, terms: string[], category?: 'Concept' | 'Mechanism' | 'Debugging' | 'Application'][];
}

export const assessmentKinds = ['Recall', 'Interview', 'Mechanism', 'Application'] as const;
export function assessmentKind(index: number) {
  return assessmentKinds[index < 5 ? 0 : index < 10 ? 1 : index < 13 ? 2 : 3];
}
