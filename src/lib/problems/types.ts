import type { TraceResult, ParseResult } from '@/lib/trace/types';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Topic =
  | 'arrays'
  | 'strings'
  | 'hashing'
  | 'two-pointers'
  | 'sliding-window'
  | 'prefix-sum'
  | 'binary-search'
  | 'sorting'
  | 'recursion'
  | 'backtracking'
  | 'linked-lists'
  | 'stacks'
  | 'queues'
  | 'trees'
  | 'binary-search-trees'
  | 'heaps'
  | 'graphs'
  | 'dynamic-programming'
  | 'greedy'
  | 'tries'
  | 'bit-manipulation'
  | 'math'
  | 'intervals';

export type Language = 'javascript' | 'java';

export const LANGUAGES: Language[] = ['javascript', 'java'];

export const LANGUAGE_LABELS: Record<Language, string> = {
  javascript: 'JavaScript',
  java: 'Java',
};

export const TOPIC_LABELS: Record<Topic, string> = {
  arrays: 'Arrays',
  strings: 'Strings',
  hashing: 'Hashing',
  'two-pointers': 'Two Pointers',
  'sliding-window': 'Sliding Window',
  'prefix-sum': 'Prefix Sum',
  'binary-search': 'Binary Search',
  sorting: 'Sorting',
  recursion: 'Recursion',
  backtracking: 'Backtracking',
  'linked-lists': 'Linked Lists',
  stacks: 'Stacks',
  queues: 'Queues',
  trees: 'Trees',
  'binary-search-trees': 'Binary Search Trees',
  heaps: 'Heaps',
  graphs: 'Graphs',
  'dynamic-programming': 'Dynamic Programming',
  greedy: 'Greedy Algorithms',
  tries: 'Tries',
  'bit-manipulation': 'Bit Manipulation',
  math: 'Math',
  intervals: 'Intervals',
};

/** One line of reference source. A `key` becomes a trace target. */
export interface CodeLine {
  key?: string;
  text: string;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface TestCase {
  name: string;
  /** Arguments passed to the solution function. */
  args: unknown[];
  expected: unknown;
  hidden?: boolean;
  comparison?: 'unordered' | 'unordered-groups' | 'longest-palindrome' | 'course-order' | 'peak-index';
}

export interface LearningContent {
  intuition: string;
  bruteForce: string;
  optimized: string;
  walkthrough: string[];
  timeComplexity: string;
  spaceComplexity: string;
  /** Brute-force complexity for this question. */
  bruteTimeComplexity?: string;
  bruteSpaceComplexity?: string;
  /** True when the brute-force value depends on the input or the brute variant. */
  bruteComplexityEstimated?: boolean;
  edgeCases: string[];
  commonMistakes: string[];
}

export type VisualizationKind =
  | 'trapping-rain-water'
  | 'array-hash-scan'
  | 'binary-search'
  | 'stack-matching'
  | 'kadane'
  | 'linked-list-reverse'
  | 'graph-bfs'
  | 'dp-table';

export interface VisualizationDefinition {
  kind: VisualizationKind;
  /** Short label shown on cards and in the workspace. */
  title: string;
  /** Honest description: what is visualized, and from which source. */
  method: string;
  trace: (input: string) => TraceResult<unknown>;
}

export interface ProblemRuntime {
  functionName: string;
  /** Parses the playground input into call arguments. */
  parse: (input: string) => ParseResult;
  defaultInput: string;
  samples: { label: string; input: string }[];
  random: () => string;
  tests: TestCase[];
  /** Extra check for solutions the test harness cannot run (for example
   * operation-based classes). Returns a reason string when unsupported. */
  executionNote?: string;
}

export interface Problem {
  id: string;
  number: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topics: Topic[];
  summary: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: ProblemExample[];
  hints: string[];
  learning: LearningContent;
  runtime: ProblemRuntime;
  code: Record<Language, CodeLine[]>;
  reference: Record<Language, CodeLine[]>;
  visualization?: VisualizationDefinition;
  estimatedMinutes: number;
  source?: string;
  imported?: boolean;
  /** First PDF placement. Filled in by the registry. */
  patternId?: string;
  patternNumber?: number;
  patternTitle?: string;
  patternPosition?: number;
}
