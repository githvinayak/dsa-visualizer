import type { Experiment, Diagnosis } from './types';
export const e = (...values: Experiment): Experiment => values;
export const b = (...values: Diagnosis): Diagnosis => values;
