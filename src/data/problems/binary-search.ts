import type { Problem } from '@/lib/problems/types';
import type { TraceResult, TraceStep } from '@/lib/trace/types';
import { fail, parseIntList, previewOf } from '@/lib/problems/parse';

export interface BinarySearchState {
  nums: number[];
  target: number;
  low: number;
  high: number;
  mid: number | null;
  found: number | null;
  eliminated: number[];
  phase: 'init' | 'search' | 'found' | 'done';
}

type Step = TraceStep<BinarySearchState>;

const DEFAULT_INPUT = '[-1, 0, 3, 5, 9, 12], 9';

function parseInput(input: string) {
  const splitIndex = input.lastIndexOf(',');
  if (splitIndex < 0) return fail('Use a sorted array and a target, for example: [-1, 0, 3, 5, 9, 12], 9');
  const arr = parseIntList(input.slice(0, splitIndex), { minLength: 0, maxLength: 64 });
  if (!arr.ok) return fail(arr.error);
  const targetPart = input.slice(splitIndex + 1).trim();
  if (!/^-?\d+$/.test(targetPart)) return fail('The target must be one whole number.');
  if (arr.value.some((n, i) => i > 0 && arr.value[i - 1] > n)) {
    return fail('Binary search needs a sorted array. Sort the values first.');
  }
  return { ok: true as const, nums: arr.value, target: Number(targetPart) };
}

export function binarySearchTrace(input: string): TraceResult<BinarySearchState> {
  const parsed = parseInput(input);
  if (!parsed.ok) return { steps: [], result: parsed.error };

  const { nums, target } = parsed;
  let low = 0;
  let high = nums.length - 1;
  let mid: number | null = null;
  let found: number | null = null;
  let phase: BinarySearchState['phase'] = 'init';
  const eliminated: number[] = [];
  const steps: Step[] = [];

  const snapshot = (): BinarySearchState => ({
    nums: [...nums],
    target,
    low,
    high,
    mid,
    found,
    eliminated: [...eliminated],
    phase,
  });

  const push = (lineKey: string, operation: Step['operation'], explanation: string) => {
    steps.push({
      lineKey,
      operation,
      explanation,
      variables: { low, high, mid: mid ?? '-', target, remaining: Math.max(0, high - low + 1) },
      state: snapshot(),
    });
  };

  push('init', 'init', `Search for ${target}. The window covers indices ${low} to ${high}.`,);

  while (low <= high) {
    phase = 'search';
    push('while', 'compare', `low = ${low} ≤ high = ${high}, so the window is not empty.`);

    mid = Math.floor((low + high) / 2);
    push('mid', 'compute', `mid = (${low} + ${high}) / 2 rounded down = ${mid}. nums[${mid}] = ${nums[mid]}.`);

    if (nums[mid] === target) {
      found = mid;
      phase = 'found';
      push('found', 'found', `nums[${mid}] = ${target}. Return index ${mid}.`);
      break;
    }

    if (nums[mid] < target) {
      for (let i = low; i <= mid; i += 1) if (!eliminated.includes(i)) eliminated.push(i);
      push('goRight', 'move', `${nums[mid]} < ${target}, so the left half cannot hold the target. Move low to ${mid + 1}.`);
      low = mid + 1;
      push('goRight', 'move', `New window: indices ${low} to ${high}.`);
    } else {
      for (let i = mid; i <= high; i += 1) if (!eliminated.includes(i)) eliminated.push(i);
      push('goLeft', 'move', `${nums[mid]} > ${target}, so the right half cannot hold the target. Move high to ${mid - 1}.`);
      high = mid - 1;
      push('goLeft', 'move', `New window: indices ${low} to ${high}.`);
    }
  }

  mid = null;
  phase = 'done';
  push(
    'return',
    'complete',
    found === null ? `low = ${low} passed high = ${high}. ${target} is not in the array; return -1.` : `Found ${target} at index ${found}.`,
  );

  return { steps, result: found === null ? '-1' : `${found}` };
}

const jsReference = [
  { key: 'signature', text: 'function search(nums, target) {' },
  { key: 'init', text: '  let low = 0;' },
  { text: '  let high = nums.length - 1;' },
  { text: '' },
  { key: 'while', text: '  while (low <= high) {' },
  { key: 'mid', text: '    const mid = Math.floor((low + high) / 2);' },
  { text: '' },
  { key: 'found', text: '    if (nums[mid] === target) return mid;' },
  { key: 'goRight', text: '    if (nums[mid] < target) low = mid + 1;' },
  { key: 'goLeft', text: '    else high = mid - 1;' },
  { text: '  }' },
  { text: '' },
  { key: 'return', text: '  return -1;' },
  { text: '}' },
];

const javaReference = [
  { key: 'signature', text: 'public int search(int[] nums, int target) {' },
  { key: 'init', text: '    int low = 0;' },
  { text: '    int high = nums.length - 1;' },
  { text: '' },
  { key: 'while', text: '    while (low <= high) {' },
  { key: 'mid', text: '        int mid = low + (high - low) / 2;' },
  { text: '' },
  { key: 'found', text: '        if (nums[mid] == target) return mid;' },
  { key: 'goRight', text: '        if (nums[mid] < target) low = mid + 1;' },
  { key: 'goLeft', text: '        else high = mid - 1;' },
  { text: '    }' },
  { text: '' },
  { key: 'return', text: '    return -1;' },
  { text: '}' },
];

export const binarySearch: Problem = {
  id: 'binary-search',
  number: 3,
  slug: 'binary-search',
  title: 'Binary Search',
  difficulty: 'easy',
  topics: ['binary-search', 'arrays'],
  summary: 'Halve the search window until one index remains.',
  description:
    'Given a sorted array of integers and a target, return the index of the target, or -1 when it is absent. Each step must discard half of the remaining values.',
  inputFormat: 'A sorted array of integers, then the target integer.',
  outputFormat: 'One index, or -1.',
  constraints: ['0 ≤ n ≤ 10⁴', 'nums is sorted in ascending order', '-10⁴ ≤ nums[i], target ≤ 10⁴'],
  examples: [
    { input: '[-1, 0, 3, 5, 9, 12], 9', output: '4' },
    { input: '[-1, 0, 3, 5, 9, 12], 2', output: '-1' },
  ],
  hints: [
    'Compare the middle value with the target. What does the sorted order tell you about the half you can discard?',
    'Use while (low <= high), not low < high, or a single-element window is skipped.',
    'Compute mid as low + (high - low) / 2 to avoid overflow in other languages.',
  ],
  learning: {
    intuition:
      'The array is sorted. Look at the middle value: if it is too small, every value to its left is also too small. One comparison removes half of the candidates.',
    bruteForce:
      'Scan the array from left to right and compare each value. O(n) time. Correct, but it ignores the sorted order.',
    optimized:
      'Keep a window [low, high]. Compare nums[mid] with the target and move low or high past mid. The window halves each step, so at most log₂(n) comparisons: O(log n) time, O(1) space.',
    walkthrough: [
      'Set low = 0 and high = n - 1.',
      'While low <= high, compute mid.',
      'Return mid when nums[mid] equals the target.',
      'If nums[mid] is too small, move low to mid + 1. Otherwise move high to mid - 1.',
      'When the window is empty, return -1.',
    ],
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    edgeCases: [
      'Empty array: return -1 immediately.',
      'One element: the loop must run once.',
      'Target smaller than every value, or larger than every value.',
      'Target at index 0 or at the last index.',
    ],
    commonMistakes: [
      'Using low < high and missing the last candidate.',
      'Forgetting to move past mid, which causes an infinite loop.',
      'Searching an unsorted array.',
    ],
  },
  estimatedMinutes: 10,
  source: '8-week pattern plan · Binary Search',
  runtime: {
    functionName: 'search',
    defaultInput: DEFAULT_INPUT,
    parse: (input) => {
      const parsed = parseInput(input);
      if (!parsed.ok) return fail(parsed.error);
      return { ok: true, args: [parsed.nums, parsed.target], preview: previewOf([parsed.nums, parsed.target]) };
    },
    samples: [
      { label: 'Found', input: DEFAULT_INPUT },
      { label: 'Missing', input: '[-1, 0, 3, 5, 9, 12], 2' },
      { label: 'Single value', input: '[7], 7' },
      { label: 'Empty', input: '[], 3' },
    ],
    random: () => {
      const nums = Array.from({ length: 7 }, () => Math.floor(Math.random() * 20))
        .sort((a, b) => a - b)
        .filter((v, i, a) => i === 0 || v !== a[i - 1]);
      const pool = [...nums, Math.floor(Math.random() * 25)];
      const target = pool[Math.floor(Math.random() * pool.length)];
      return `[${nums.join(', ')}], ${target}`;
    },
    tests: [
      { name: 'Found', args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { name: 'Missing', args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { name: 'Single value', args: [[7], 7], expected: 0 },
      { name: 'Empty', args: [[], 3], expected: -1 },
      { name: 'First index', args: [[1, 2, 3, 4, 5], 1], expected: 0 },
      { name: 'Hidden: last index', args: [[1, 2, 3, 4, 5], 5], expected: 4, hidden: true },
    ],
  },
  visualization: {
    kind: 'binary-search',
    title: 'Shrinking window',
    method: 'Generated from an instrumented iterative reference run.',
    trace: (input) => binarySearchTrace(input) as TraceResult<unknown>,
  },
  code: {
    javascript: [
      { text: '/**' },
      { text: ' * @param {number[]} nums — sorted' },
      { text: ' * @param {number} target' },
      { text: ' * @returns {number}' },
      { text: ' */' },
      { text: 'function search(nums, target) {' },
      { text: '  // Write your solution here.' },
      { text: '  return -1;' },
      { text: '}' },
    ],
    java: [
      { text: 'class Solution {' },
      { text: '    public int search(int[] nums, int target) {' },
      { text: '        // Write your solution here.' },
      { text: '        return -1;' },
      { text: '    }' },
      { text: '}' },
    ],
  },
  reference: { javascript: jsReference, java: javaReference },
};
