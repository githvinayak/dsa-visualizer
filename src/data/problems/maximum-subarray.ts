import type { Problem } from '@/lib/problems/types';
import type { TraceResult, TraceStep } from '@/lib/trace/types';
import { fail, parseIntList, previewOf } from '@/lib/problems/parse';

export interface KadaneState {
  nums: number[];
  index: number | null;
  current: number;
  best: number;
  currentStart: number;
  bestRange: [number, number] | null;
  action: 'start' | 'extend' | 'restart' | 'done';
}

type Step = TraceStep<KadaneState>;

const DEFAULT_INPUT = '[-2, 1, -3, 4, -1, 2, 1, -5, 4]';

function parseInput(input: string) {
  return parseIntList(input, { minLength: 1, maxLength: 64, min: -10000, max: 10000 });
}

export function kadaneTrace(input: string): TraceResult<KadaneState> {
  const parsed = parseInput(input);
  if (!parsed.ok) return { steps: [], result: parsed.error };

  const nums = parsed.value;
  let index: number | null = 0;
  let current = nums[0];
  let best = nums[0];
  let currentStart = 0;
  let bestRange: [number, number] | null = [0, 0];
  let action: KadaneState['action'] = 'start';
  const steps: Step[] = [];

  const snapshot = (): KadaneState => ({
    nums: [...nums],
    index,
    current,
    best,
    currentStart,
    bestRange: bestRange ? [...bestRange] as [number, number] : null,
    action,
  });

  const push = (lineKey: string, operation: Step['operation'], explanation: string) => {
    steps.push({
      lineKey,
      operation,
      explanation,
      variables: {
        index: index ?? '-',
        currentSum: current,
        best,
        window: bestRange ? `[${bestRange[0]}..${bestRange[1]}]` : '-',
      },
      state: snapshot(),
    });
  };

  push('init', 'init', `Start at nums[0] = ${nums[0]}. The best sum so far is also ${nums[0]}.`);

  for (let i = 1; i < nums.length; i += 1) {
    index = i;
    push('loop', 'visit', `Consider nums[${i}] = ${nums[i]}. Should the subarray extend, or restart here?`);

    const previous = current;
    if (previous + nums[i] < nums[i]) {
      currentStart = i;
      current = nums[i];
      action = 'restart';
      push(
        'restart',
        'update',
        `${previous} + ${nums[i]} = ${previous + nums[i]} is smaller than ${nums[i]} alone, so start a new subarray at index ${i}. Current sum = ${current}.`,
      );
    } else {
      current += nums[i];
      action = 'extend';
      push('extend', 'compute', `Extend the running subarray with ${nums[i]}. Current sum = ${current}.`);
    }

    if (current > best) {
      const previousBest = best;
      best = current;
      bestRange = [currentStart, i];
      push(
        'best',
        'update',
        `Current sum ${current} beats the previous best of ${previousBest}. Best is now ${best} over indices ${currentStart}..${i}.`,
      );
    }
  }

  index = null;
  action = 'done';
  push(
    'return',
    'complete',
    `The scan is complete. The largest subarray sum is ${best}${
      bestRange ? `, from index ${bestRange[0]} to ${bestRange[1]}` : ''
    }.`,
  );

  return { steps, result: `${best}` };
}

const jsReference = [
  { key: 'signature', text: 'function maxSubArray(nums) {' },
  { key: 'init', text: '  let current = nums[0];' },
  { text: '  let best = nums[0];' },
  { text: '' },
  { key: 'loop', text: '  for (let i = 1; i < nums.length; i++) {' },
  { key: 'restart', text: '    current = Math.max(nums[i], current + nums[i]);' },
  { text: '' },
  { key: 'extend', text: '    // current is the best sum that ends at i' },
  { key: 'best', text: '    best = Math.max(best, current);' },
  { text: '  }' },
  { text: '' },
  { key: 'return', text: '  return best;' },
  { text: '}' },
];

const javaReference = [
  { key: 'signature', text: 'public int maxSubArray(int[] nums) {' },
  { key: 'init', text: '    int current = nums[0];' },
  { text: '    int best = nums[0];' },
  { text: '' },
  { key: 'loop', text: '    for (int i = 1; i < nums.length; i++) {' },
  { key: 'restart', text: '        current = Math.max(nums[i], current + nums[i]);' },
  { text: '' },
  { key: 'extend', text: '        // current is the best sum that ends at i' },
  { key: 'best', text: '        best = Math.max(best, current);' },
  { text: '    }' },
  { text: '' },
  { key: 'return', text: '    return best;' },
  { text: '}' },
];

export const maximumSubarray: Problem = {
  id: 'maximum-subarray',
  number: 5,
  slug: 'maximum-subarray',
  title: 'Maximum Subarray',
  difficulty: 'medium',
  topics: ['arrays', 'dynamic-programming'],
  summary: "Kadane's algorithm keeps only the best sum that ends here.",
  description:
    'Given an integer array, find the contiguous subarray with the largest sum and return that sum. The array always has at least one number.',
  inputFormat: 'An array of integers.',
  outputFormat: 'One integer: the largest subarray sum.',
  constraints: ['1 ≤ n ≤ 10⁵', '-10⁴ ≤ nums[i] ≤ 10⁴'],
  examples: [
    { input: '[-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', explanation: 'The subarray [4, -1, 2, 1] sums to 6.' },
    { input: '[1]', output: '1' },
    { input: '[-5, -3, -9]', output: '-3' },
  ],
  hints: [
    'For each index, ask for the best sum of a subarray that ends exactly at this index.',
    'That value is either the number alone, or the previous best plus the number.',
    'Track the global best as you go. Negative prefix sums are never worth keeping.',
  ],
  learning: {
    intuition:
      'A subarray that ends at index i either extends the best subarray ending at i - 1, or starts fresh at i. Keep both answers and take the larger. A negative prefix only hurts, so restarting is often better.',
    bruteForce:
      'Try every start index and extend the end, adding values as you go. O(n²) time, O(1) space. It is easy to reason about but too slow for large arrays.',
    optimized:
      "Kadane's algorithm keeps current = max(nums[i], current + nums[i]) and best = max(best, current). One pass, O(n) time, O(1) space.",
    walkthrough: [
      'Initialise current and best with the first value.',
      'For each next value: extend the current run or start a new run, whichever is larger.',
      'Update the best answer.',
      'Return best after the scan.',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    edgeCases: [
      'All values are negative: the answer is the single largest value, not 0.',
      'A single element.',
      'Zeros inside the array.',
      'A long positive run after a deep negative dip.',
    ],
    commonMistakes: [
      'Starting best at 0, which returns 0 for an all-negative array.',
      'Resetting the sum to 0 instead of the current element.',
      'Confusing the sum with the length of the subarray.',
    ],
  },
  estimatedMinutes: 15,
  source: '8-week pattern plan · Arrays & Hashing',
  runtime: {
    functionName: 'maxSubArray',
    defaultInput: DEFAULT_INPUT,
    parse: (input) => {
      const parsed = parseInput(input);
      if (!parsed.ok) return fail(parsed.error);
      return { ok: true, args: [parsed.value], preview: previewOf(parsed.value) };
    },
    samples: [
      { label: 'Classic', input: DEFAULT_INPUT },
      { label: 'One value', input: '[1]' },
      { label: 'All negative', input: '[-5, -3, -9]' },
      { label: 'All positive', input: '[2, 3, 4]' },
    ],
    random: () => {
      const nums = Array.from({ length: 8 }, () => Math.floor(Math.random() * 21) - 10);
      return `[${nums.join(', ')}]`;
    },
    tests: [
      { name: 'Classic', args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { name: 'One value', args: [[1]], expected: 1 },
      { name: 'All negative', args: [[-5, -3, -9]], expected: -3 },
      { name: 'All positive', args: [[2, 3, 4]], expected: 9 },
      { name: 'Hidden: zero in the middle', args: [[-1, 0, -2]], expected: 0, hidden: true },
    ],
  },
  visualization: {
    kind: 'kadane',
    title: 'Running sum bars',
    method: 'Generated from an instrumented Kadane reference run.',
    trace: (input) => kadaneTrace(input) as TraceResult<unknown>,
  },
  code: {
    javascript: [
      { text: '/**' },
      { text: ' * @param {number[]} nums' },
      { text: ' * @returns {number}' },
      { text: ' */' },
      { text: 'function maxSubArray(nums) {' },
      { text: '  // Write your solution here.' },
      { text: '  return 0;' },
      { text: '}' },
    ],
    java: [
      { text: 'class Solution {' },
      { text: '    public int maxSubArray(int[] nums) {' },
      { text: '        // Write your solution here.' },
      { text: '        return 0;' },
      { text: '    }' },
      { text: '}' },
    ],
  },
  reference: { javascript: jsReference, java: javaReference },
};
