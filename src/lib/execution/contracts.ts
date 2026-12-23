import type { Language } from '@/lib/problems/types';

export type TestStatus = 'passed' | 'failed' | 'error' | 'timeout';

export interface TestResult {
  name: string;
  hidden: boolean;
  status: TestStatus;
  /** Arguments passed to the solution function for this test. */
  args?: unknown[];
  expected?: string;
  actual?: string;
  error?: string;
  durationMs: number;
}

export interface RunRequest {
  problemSlug: string;
  language: Language;
  code: string;
}

export interface RunResponse {
  ok: boolean;
  language: Language;
  status: 'completed' | 'unsupported' | 'error';
  summary: string;
  results: TestResult[];
  passed: number;
  total: number;
  error?: string;
  logs: string[];
}

export interface LanguageAvailability {
  language: Language;
  available: boolean;
  reason: string;
  detail?: string;
}
