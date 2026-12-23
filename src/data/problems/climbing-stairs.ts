import type { Problem } from '@/lib/problems/types';
import type { TraceResult, TraceStep } from '@/lib/trace/types';
import { fail } from '@/lib/problems/parse';

export interface ClimbState {
  n: number;
  dp: (number | null)[];
  current: number | null;
  dependencies: number[];
  phase: 'init' | 'base' | 'fill' | 'done';
}

type Step = TraceStep<ClimbState>;

function parseInput(input: string) {
  const trimmed = input.trim();
  if (!/^\d+$/.test(trimmed)) return fail('Enter one whole number of steps, for example 5.');
  const n = Number(trimmed);
  if (n > 20) return fail('Keep n at 20 or fewer in the playground.');
  return { ok: true as const, n };
}

export function climbTrace(input: string): TraceResult<ClimbState> {
  const parsed = parseInput(input);
  if (!parsed.ok) return { steps: [], result: parsed.error };

  const { n } = parsed;
  const dp: (number | null)[] = new Array(n + 1).fill(null);
  let current: number | null = null;
  let dependencies: number[] = [];
  let phase: ClimbState['phase'] = 'init';
  const steps: Step[] = [];

  const snapshot = (): ClimbState => ({
    n,
    dp: [...dp],
    current,
    dependencies: [...dependencies],
    phase,
  });

  const push = (lineKey: string, operation: Step['operation'], explanation: string) => {
    steps.push({
      lineKey,
      operation,
      explanation,
      variables: {
        n,
        current: current ?? '-',
        value: current === null ? '-' : dp[current] ?? '-',
      },
      state: snapshot(),
    });
  };

  push('init', 'init', `Create a table of ${n + 1} cells. Each cell will hold the number of ways to reach that step.`);

  dp[0] = 1;
  phase = 'base';
  push('base0', 'update', 'There is one way to stand at step 0: take no steps.');

  if (n >= 1) {
    dp[1] = 1;
    push('base1', 'update', 'There is one way to reach step 1: one single step.');
  }

  for (let i = 2; i <= n; i += 1) {
    current = i;
    dependencies = [i - 1, i - 2];
    phase = 'fill';
    push('loop', 'visit', `To reach step ${i}, come from step ${i - 1} with one step, or from step ${i - 2} with two steps.`);
    dp[i] = (dp[i - 1] ?? 0) + (dp[i - 2] ?? 0);
    push(
      'compute',
      'compute',
      `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}.`,
    );
  }

  current = null;
  dependencies = [];
  phase = 'done';
  push(
    'return',
    'complete',
    n === 0
      ? 'With zero steps there is exactly one way: do nothing. Return 1.'
      : `The table is complete. There are ${dp[n]} distinct ways to climb ${n} step${n === 1 ? '' : 's'}.`,
  );

  return { steps, result: `${dp[n]}` };
}

const jsReference = [
  { key: 'signature', text: 'function climbStairs(n) {' },
  { key: 'init', text: '  const dp = new Array(n + 1).fill(0);' },
  { text: '' },
  { key: 'base0', text: '  dp[0] = 1;' },
  { key: 'base1', text: '  if (n >= 1) dp[1] = 1;' },
  { text: '' },
  { key: 'loop', text: '  for (let i = 2; i <= n; i++) {' },
  { key: 'compute', text: '    dp[i] = dp[i - 1] + dp[i - 2];' },
  { text: '  }' },
  { text: '' },
  { key: 'return', text: '  return dp[n];' },
  { text: '}' },
];

const javaReference = [
  { key: 'signature', text: 'public int climbStairs(int n) {' },
  { key: 'init', text: '    int[] dp = new int[n + 1];' },
  { text: '' },
  { key: 'base0', text: '    dp[0] = 1;' },
  { key: 'base1', text: '    if (n >= 1) dp[1] = 1;' },
  { text: '' },
  { key: 'loop', text: '    for (int i = 2; i <= n; i++) {' },
  { key: 'compute', text: '        dp[i] = dp[i - 1] + dp[i - 2];' },
  { text: '    }' },
  { text: '' },
  { key: 'return', text: '    return dp[n];' },
  { text: '}' },
];

export const climbingStairs: Problem = {
  id: 'climbing-stairs',
  number: 8,
  slug: 'climbing-stairs',
  title: 'Climbing Stairs',
  difficulty: 'easy',
  topics: ['dynamic-programming', 'recursion'],
  summary: 'Each step count is the sum of the two previous counts.',
  description:
    'You climb a staircase with n steps. Each move takes 1 or 2 steps. Return how many distinct ways you can reach the top.',
  inputFormat: 'One whole number n.',
  outputFormat: 'One integer: the number of distinct ways.',
  constraints: ['0 ≤ n ≤ 20 in the playground', 'The answer fits in a 32-bit integer'],
  examples: [
    { input: '2', output: '2', explanation: '1 + 1 or 2.' },
    { input: '3', output: '3', explanation: '1+1+1, 1+2, 2+1.' },
    { input: '5', output: '8' },
  ],
  hints: [
    'The last move is either 1 step or 2 steps. What two smaller subproblems does that create?',
    'This is the Fibonacci recurrence with different base cases.',
    'Use a table so each subproblem is computed once.',
  ],
  learning: {
    intuition:
      'To reach step i, your last move came from step i - 1 or step i - 2. So ways(i) = ways(i - 1) + ways(i - 2). Build the answer from the bottom up.',
    bruteForce:
      'Recursively try both moves at every step. It counts correctly but recomputes the same subproblems many times: O(2ⁿ) time.',
    optimized:
      'Fill a DP table: dp[0] = 1, dp[1] = 1, dp[i] = dp[i - 1] + dp[i - 2]. O(n) time. Space can be reduced to O(1) with two variables.',
    walkthrough: [
      'Set dp[0] = 1 and dp[1] = 1.',
      'For i from 2 to n: dp[i] = dp[i - 1] + dp[i - 2].',
      'Return dp[n].',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) for the table, O(1) with two rolling variables.',
    edgeCases: ['n = 0 (one way: do nothing)', 'n = 1', 'Large n: the count grows fast'],
    commonMistakes: [
      'Setting dp[0] = 0, which breaks every later cell.',
      'Swapping the base cases.',
      'Using recursion without memoization.',
    ],
  },
  estimatedMinutes: 12,
  source: '8-week pattern plan · Dynamic Programming',
  runtime: {
    functionName: 'climbStairs',
    defaultInput: '5',
    parse: (input) => {
      const parsed = parseInput(input);
      if (!parsed.ok) return fail(parsed.error);
      return { ok: true, args: [parsed.n], preview: `${parsed.n}` };
    },
    samples: [
      { label: 'Five steps', input: '5' },
      { label: 'Two steps', input: '2' },
      { label: 'Three steps', input: '3' },
      { label: 'Zero steps', input: '0' },
    ],
    random: () => `${1 + Math.floor(Math.random() * 12)}`,
    tests: [
      { name: 'Two steps', args: [2], expected: 2 },
      { name: 'Three steps', args: [3], expected: 3 },
      { name: 'Five steps', args: [5], expected: 8 },
      { name: 'Zero steps', args: [0], expected: 1 },
      { name: 'One step', args: [1], expected: 1 },
      { name: 'Hidden: ten steps', args: [10], expected: 89, hidden: true },
    ],
  },
  visualization: {
    kind: 'dp-table',
    title: 'DP table fill',
    method: 'Generated from an instrumented tabulation reference run.',
    trace: (input) => climbTrace(input) as TraceResult<unknown>,
  },
  code: {
    javascript: [
      { text: '/**' },
      { text: ' * @param {number} n' },
      { text: ' * @returns {number}' },
      { text: ' */' },
      { text: 'function climbStairs(n) {' },
      { text: '  // Write your solution here.' },
      { text: '  return 0;' },
      { text: '}' },
    ],
    java: [
      { text: 'class Solution {' },
      { text: '    public int climbStairs(int n) {' },
      { text: '        // Write your solution here.' },
      { text: '        return 0;' },
      { text: '    }' },
      { text: '}' },
    ],
  },
  reference: { javascript: jsReference, java: javaReference },
};
