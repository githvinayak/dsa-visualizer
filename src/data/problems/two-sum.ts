import type { Problem } from '@/lib/problems/types';
import type { TraceResult, TraceStep } from '@/lib/trace/types';
import { fail, parseIntList, previewOf } from '@/lib/problems/parse';

export interface TwoSumState {
  nums: number[];
  target: number;
  index: number | null;
  seen: { value: number; index: number }[];
  complement: number | null;
  pair: [number, number] | null;
  phase: 'init' | 'scan' | 'found' | 'done';
}

type Step = TraceStep<TwoSumState>;

const DEFAULT_INPUT = '[2, 7, 11, 15], 9';

function parseInput(input: string) {
  const splitIndex = input.lastIndexOf(',');
  if (splitIndex < 0) return fail('Use an array and a target, for example: [2, 7, 11, 15], 9');
  const arrayPart = input.slice(0, splitIndex).trim();
  const targetPart = input.slice(splitIndex + 1).trim();
  const arr = parseIntList(arrayPart, { minLength: 0, maxLength: 64, min: -10000, max: 10000 });
  if (!arr.ok) return fail(arr.error);
  if (!/^-?\d+$/.test(targetPart)) return fail('The target must be one whole number.');
  return { ok: true as const, nums: arr.value, target: Number(targetPart) };
}

export function twoSumTrace(input: string): TraceResult<TwoSumState> {
  const parsed = parseInput(input);
  if (!parsed.ok) return { steps: [], result: parsed.error };

  const { nums, target } = parsed;
  const steps: Step[] = [];
  const seen: { value: number; index: number }[] = [];
  let index: number | null = 0;
  let complement: number | null = target - nums[0];
  let pair: [number, number] | null = null;

  const snapshot = (phase: TwoSumState['phase']): TwoSumState => ({
    nums: [...nums],
    target,
    index,
    seen: seen.map((s) => ({ ...s })),
    complement,
    pair,
    phase,
  });

  const push = (lineKey: string, operation: Step['operation'], explanation: string, state: TwoSumState) => {
    steps.push({
      lineKey,
      operation,
      explanation,
      variables: { index: index ?? '-', complement: complement ?? '-', target, found: pair ? `[${pair}]` : 'no' },
      state,
    });
  };

  push('init', 'init', 'Create an empty map. It will hold each value and the index where it was seen.', snapshot('init'));

  let answer: [number, number] | null = null;

  for (let i = 0; i < nums.length; i += 1) {
    index = i;
    complement = target - nums[i];
    push(
      'loop',
      'compare',
      `Read nums[${i}] = ${nums[i]}. The value that completes the pair is ${target} - ${nums[i]} = ${complement}.`,
      snapshot('scan'),
    );

    const match = seen.find((entry) => entry.value === complement);
    push(
      'check',
      'compare',
      match
        ? `The map contains ${complement} at index ${match.index}. A pair is found.`
        : `The map does not contain ${complement} yet. Store ${nums[i]} at index ${i} and continue.`,
      snapshot(match ? 'found' : 'scan'),
    );

    if (match) {
      pair = [match.index, i].sort((a, b) => a - b) as [number, number];
      answer = pair;
      push(
        'found',
        'found',
        `Indices ${pair[0]} and ${pair[1]} hold ${nums[pair[0]]} and ${nums[pair[1]]}. They add up to ${target}.`,
        snapshot('found'),
      );
      break;
    }

    seen.push({ value: nums[i], index: i });
    push(
      'store',
      'update',
      `Store ${nums[i]} → index ${i} in the map. The map now has ${seen.length} entr${seen.length === 1 ? 'y' : 'ies'}.`,
      snapshot('scan'),
    );
  }

  index = null;
  complement = null;
  push(
    'return',
    'complete',
    answer
      ? `Return [${answer[0]}, ${answer[1]}]. One pass through the array was enough.`
      : 'No pair adds up to the target, so the answer is an empty array. The scan is complete.',
    snapshot('done'),
  );

  return { steps, result: answer ? `[${answer[0]}, ${answer[1]}]` : '[]' };
}

const jsReference = [
  { key: 'signature', text: 'function twoSum(nums, target) {' },
  { key: 'init', text: '  const seen = new Map();' },
  { text: '' },
  { key: 'loop', text: '  for (let i = 0; i < nums.length; i++) {' },
  { text: '    const complement = target - nums[i];' },
  { key: 'check', text: '    if (seen.has(complement)) {' },
  { key: 'found', text: '      return [seen.get(complement), i];' },
  { text: '    }' },
  { key: 'store', text: '    seen.set(nums[i], i);' },
  { text: '  }' },
  { text: '' },
  { key: 'return', text: '  return [];' },
  { text: '}' },
];

const javaReference = [
  { key: 'signature', text: 'public int[] twoSum(int[] nums, int target) {' },
  { key: 'init', text: '    Map<Integer, Integer> seen = new HashMap<>();' },
  { text: '' },
  { key: 'loop', text: '    for (int i = 0; i < nums.length; i++) {' },
  { text: '        int complement = target - nums[i];' },
  { key: 'check', text: '        if (seen.containsKey(complement)) {' },
  { key: 'found', text: '            return new int[] { seen.get(complement), i };' },
  { text: '        }' },
  { key: 'store', text: '        seen.put(nums[i], i);' },
  { text: '    }' },
  { text: '' },
  { key: 'return', text: '    return new int[0];' },
  { text: '}' },
];

export const twoSum: Problem = {
  id: 'two-sum',
  number: 2,
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'easy',
  topics: ['arrays', 'hashing'],
  summary: 'One pass with a hash map turns a nested search into a lookup.',
  description:
    'Given an array of integers and a target, return the indices of the two numbers that add up to the target. Each input has exactly one answer and the same element may not be used twice.',
  inputFormat: 'An array of integers, then the target integer.',
  outputFormat: 'Two indices, in ascending order.',
  constraints: ['2 ≤ n ≤ 10⁴', '-10⁹ ≤ nums[i], target ≤ 10⁹', 'Exactly one valid answer in the test data.'],
  examples: [
    { input: '[2, 7, 11, 15], 9', output: '[0, 1]', explanation: '2 + 7 = 9.' },
    { input: '[3, 2, 4], 6', output: '[1, 2]' },
  ],
  hints: [
    'The brute force checks every pair. What would let you test one number in O(1)?',
    'For a value x, the missing value is target - x. Can you remember values you already passed?',
    'Store the value, not the index, as the map key, and put the value in the map after you check it.',
  ],
  learning: {
    intuition:
      'Walk the array once. For each number, ask: "Have I already seen the number that completes this pair?" A hash map answers that question in constant time.',
    bruteForce:
      'Use two nested loops: for each i, try every j > i until nums[i] + nums[j] equals the target. Correct, but O(n²) time, and it repeats work for every index.',
    optimized:
      'Keep a map from value to index. For each number, check the map for target - number. If it is there, return both indices. Otherwise add the current number to the map. One pass, O(n) time, O(n) space.',
    walkthrough: [
      'Create an empty map from value to index.',
      'For each index i, compute complement = target - nums[i].',
      'If the map has the complement, return the stored index and i.',
      'Otherwise store nums[i] with index i and continue.',
    ],
    timeComplexity: 'O(n) — one pass with constant-time map lookups.',
    spaceComplexity: 'O(n) — the map can hold every value.',
    edgeCases: [
      'The answer uses the last two elements.',
      'Negative numbers and a negative target.',
      'Two equal values, for example [3, 3] with target 6.',
      'The array has the minimum length of 2.',
    ],
    commonMistakes: [
      'Adding the current number to the map before checking it, so an element pairs with itself.',
      'Returning the values instead of the indices.',
      'Using the index as the map key instead of the value.',
    ],
  },
  estimatedMinutes: 12,
  source: '8-week pattern plan · Arrays & Hashing',
  runtime: {
    functionName: 'twoSum',
    defaultInput: DEFAULT_INPUT,
    parse: (input) => {
      const parsed = parseInput(input);
      if (!parsed.ok) return fail(parsed.error);
      return { ok: true, args: [parsed.nums, parsed.target], preview: previewOf([parsed.nums, parsed.target]) };
    },
    samples: [
      { label: 'Classic', input: DEFAULT_INPUT },
      { label: 'Late pair', input: '[3, 2, 4], 6' },
      { label: 'Duplicate values', input: '[3, 3], 6' },
    ],
    random: () => {
      const a = Math.floor(Math.random() * 9) + 1;
      const b = Math.floor(Math.random() * 9) + 1;
      const rest = Array.from({ length: 3 }, () => Math.floor(Math.random() * 9) + 1);
      const nums = [...rest, a, b].sort(() => Math.random() - 0.5);
      return `[${nums.join(', ')}], ${a + b}`;
    },
    tests: [
      { name: 'Classic', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { name: 'Middle pair', args: [[3, 2, 4], 6], expected: [1, 2] },
      { name: 'Equal values', args: [[3, 3], 6], expected: [0, 1] },
      { name: 'Negative values', args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
      { name: 'Hidden: last pair', args: [[1, 5, 9, 12, 20], 32], expected: [3, 4], hidden: true },
    ],
  },
  visualization: {
    kind: 'array-hash-scan',
    title: 'Hash map lookup',
    method: 'Generated from an instrumented single-pass reference run.',
    trace: (input) => twoSumTrace(input) as TraceResult<unknown>,
  },
  code: {
    javascript: [
      { text: '/**' },
      { text: ' * @param {number[]} nums' },
      { text: ' * @param {number} target' },
      { text: ' * @returns {number[]}' },
      { text: ' */' },
      { text: 'function twoSum(nums, target) {' },
      { text: '  // Write your solution here.' },
      { text: '  return [];' },
      { text: '}' },
    ],
    java: [
      { text: 'class Solution {' },
      { text: '    public int[] twoSum(int[] nums, int target) {' },
      { text: '        // Write your solution here.' },
      { text: '        return new int[0];' },
      { text: '    }' },
      { text: '}' },
    ],
  },
  reference: { javascript: jsReference, java: javaReference },
};
