export type Experiment = [title: string, code: string, output: string, explanation: string,
  variation: string, variationOutput: string, variationExplanation: string,
  secondVariation: string, secondOutput: string, secondExplanation: string];
export type Diagnosis = [code: string, symptom: string, mechanism: string, correction: string];
export type Question = [question: string, answer: string];
export interface TopicSpec {
  index: number;
  dependencies: number[];
  related: number[];
  foundation: string[];
  diagram: string;
  experiments: Experiment[];
  diagnoses: Diagnosis[];
  questions: Question[];
}
