import type { Problem } from '@/lib/problems/types';
import type { TraceResult, TraceStep } from '@/lib/trace/types';
import { fail, parseIntList, previewOf } from '@/lib/problems/parse';

export interface TrapState {
  heights: number[];
  left: number;
  right: number;
  leftMax: number;
  rightMax: number;
  /** Units of water trapped at each index. */
  water: number[];
  total: number;
  active: number | null;
  phase: 'init' | 'compare' | 'left' | 'right' | 'done';
}

type Step = TraceStep<TrapState>;

const DEFAULT_INPUT = '[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]';

function parseHeights(input: string) {
  return parseIntList(input, { minLength: 0, maxLength: 64, min: 0, max: 20 });
}

/**
 * Deterministic trace of the two-pointer solution. Every step is a real state
 * of the algorithm, including the water array after the update.
 */
export function trapTrace(input: string): TraceResult<TrapState> {
  const parsed = parseHeights(input);
  if (!parsed.ok) return { steps: [], result: parsed.error };

  const heights = parsed.value;
  const water = new Array<number>(heights.length).fill(0);
  let left = 0;
  let right = heights.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let total = 0;
  const steps: Step[] = [];

  const snapshot = (active: number | null, phase: TrapState['phase']): TrapState => ({
    heights: [...heights],
    left,
    right,
    leftMax,
    rightMax,
    water: [...water],
    total,
    active,
    phase,
  });

  const push = (
    lineKey: string,
    operation: Step['operation'],
    explanation: string,
    state: TrapState,
    extra: Record<string, string | number> = {},
  ) => {
    steps.push({
      lineKey,
      operation,
      explanation,
      variables: {
        left,
        right,
        leftMax,
        rightMax,
        total,
        ...extra,
      },
      state,
    });
  };

  if (heights.length === 0) {
    push('return', 'complete', 'The array is empty, so no water can be trapped.', snapshot(null, 'done'));
    return { steps, result: '0 units' };
  }

  push(
    'initLeft',
    'init',
    `Start with left at index 0 and right at index ${heights.length - 1}. The tallest wall on each side decides the water level.`,
    snapshot(null, 'init'),
  );

  while (left < right) {
    push(
      'while',
      'compare',
      `left = ${left} and right = ${right}. The window still has space, so keep going.`,
      snapshot(null, 'compare'),
    );

    if (heights[left] < heights[right]) {
      push(
        'compare',
        'compare',
        `height[${left}] = ${heights[left]} is lower than height[${right}] = ${heights[right]}, so the left wall limits the water. Work on the left side.`,
        snapshot(left, 'left'),
      );

      if (heights[left] >= leftMax) {
        leftMax = heights[left];
        push(
          'setLeftMax',
          'update',
          `height[${left}] = ${heights[left]} sets a new left maximum of ${leftMax}. No water can sit on a wall that is the tallest so far.`,
          snapshot(left, 'left'),
        );
      } else {
        const trapped = leftMax - heights[left];
        water[left] = trapped;
        total += trapped;
        push(
          'addLeftWater',
          'compute',
          `Water above index ${left} = leftMax (${leftMax}) - height (${heights[left]}) = ${trapped} unit${
            trapped === 1 ? '' : 's'
          }. Total is now ${total}.`,
          snapshot(left, 'left'),
          { trapped },
        );
      }

      left += 1;
      push(
        'moveLeft',
        'move',
        `Move the left pointer to index ${left}. Total water stays at ${total}.`,
        snapshot(left < heights.length ? left : null, 'left'),
      );
    } else {
      push(
        'compare',
        'compare',
        `height[${right}] = ${heights[right]} is not higher than height[${left}] = ${heights[left]}, so the right wall limits the water. Work on the right side.`,
        snapshot(right, 'right'),
      );

      if (heights[right] >= rightMax) {
        rightMax = heights[right];
        push(
          'setRightMax',
          'update',
          `height[${right}] = ${heights[right]} sets a new right maximum of ${rightMax}. Water stays at 0 here.`,
          snapshot(right, 'right'),
        );
      } else {
        const trapped = rightMax - heights[right];
        water[right] = trapped;
        total += trapped;
        push(
          'addRightWater',
          'compute',
          `Water above index ${right} = rightMax (${rightMax}) - height (${heights[right]}) = ${trapped} unit${
            trapped === 1 ? '' : 's'
          }. Total is now ${total}.`,
          snapshot(right, 'right'),
          { trapped },
        );
      }

      right -= 1;
      push(
        'moveRight',
        'move',
        `Move the right pointer to index ${right}. Total water stays at ${total}.`,
        snapshot(right >= 0 ? right : null, 'right'),
      );
    }
  }

  push(
    'return',
    'complete',
    `The pointers meet at index ${left}. All water is counted: ${total} unit${total === 1 ? '' : 's'} trapped.`,
    snapshot(null, 'done'),
  );

  return { steps, result: `${total} unit${total === 1 ? '' : 's'}` };
}

const javascriptCode = [
  { key: 'signature', text: 'function trap(height) {' },
  { text: '  // Two pointers from both ends.' },
  { key: 'initLeft', text: '  let left = 0;' },
  { key: 'initRight', text: '  let right = height.length - 1;' },
  { key: 'initMax', text: '  let leftMax = 0;' },
  { text: '  let rightMax = 0;' },
  { key: 'initTotal', text: '  let total = 0;' },
  { text: '' },
  { key: 'while', text: '  while (left < right) {' },
  { key: 'compare', text: '    if (height[left] < height[right]) {' },
  { key: 'leftCheck', text: '      if (height[left] >= leftMax) {' },
  { key: 'setLeftMax', text: '        leftMax = height[left];' },
  { text: '      } else {' },
  { key: 'addLeftWater', text: '        total += leftMax - height[left];' },
  { text: '      }' },
  { key: 'moveLeft', text: '      left++;' },
  { text: '    } else {' },
  { key: 'rightCheck', text: '      if (height[right] >= rightMax) {' },
  { key: 'setRightMax', text: '        rightMax = height[right];' },
  { text: '      } else {' },
  { key: 'addRightWater', text: '        total += rightMax - height[right];' },
  { text: '      }' },
  { key: 'moveRight', text: '      right--;' },
  { text: '    }' },
  { key: 'loopEnd', text: '  }' },
  { text: '' },
  { key: 'return', text: '  return total;' },
  { text: '}' },
];

const javaCode = [
  { key: 'signature', text: 'public int trap(int[] height) {' },
  { text: '    // Two pointers from both ends.' },
  { key: 'initLeft', text: '    int left = 0;' },
  { key: 'initRight', text: '    int right = height.length - 1;' },
  { key: 'initMax', text: '    int leftMax = 0;' },
  { text: '    int rightMax = 0;' },
  { key: 'initTotal', text: '    int total = 0;' },
  { text: '' },
  { key: 'while', text: '    while (left < right) {' },
  { key: 'compare', text: '        if (height[left] < height[right]) {' },
  { key: 'leftCheck', text: '            if (height[left] >= leftMax) {' },
  { key: 'setLeftMax', text: '                leftMax = height[left];' },
  { text: '            } else {' },
  { key: 'addLeftWater', text: '                total += leftMax - height[left];' },
  { text: '            }' },
  { key: 'moveLeft', text: '            left++;' },
  { text: '        } else {' },
  { key: 'rightCheck', text: '            if (height[right] >= rightMax) {' },
  { key: 'setRightMax', text: '                rightMax = height[right];' },
  { text: '            } else {' },
  { key: 'addRightWater', text: '                total += rightMax - height[right];' },
  { text: '            }' },
  { key: 'moveRight', text: '            right--;' },
  { text: '        }' },
  { key: 'loopEnd', text: '    }' },
  { text: '' },
  { key: 'return', text: '    return total;' },
  { text: '}' },
];

export const trappingRainWater: Problem = {
  id: 'trapping-rain-water',
  number: 1,
  slug: 'trapping-rain-water',
  title: 'Trapping Rain Water',
  difficulty: 'hard',
  topics: ['two-pointers', 'arrays'],
  summary: 'Two pointers from both ends count trapped water in one pass.',
  description:
    'Given n non-negative integers that represent an elevation map, where each bar has width 1, compute how much water it can trap after raining.',
  inputFormat: 'An array of non-negative heights. Each value is the height of one building.',
  outputFormat: 'One integer: the total units of trapped water.',
  constraints: [
    '0 ≤ n ≤ 64 in the playground (2 × 10⁴ in the original problem)',
    '0 ≤ height[i] ≤ 20 in the playground',
    'Every bar has width 1.',
  ],
  examples: [
    {
      input: '[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]',
      output: '6',
      explanation: 'Six units sit in the gaps between the bars.',
    },
    { input: '[4, 2, 0, 3, 2, 5]', output: '9' },
    { input: '[]', output: '0' },
  ],
  hints: [
    'Water above a bar is limited by the shorter of the tallest walls on its left and right.',
    'You do not need both tallest walls for a bar. If the tallest wall on one side is shorter, that side decides the level.',
    'Move the pointer on the shorter side. Keep the maximum height seen on each side.',
  ],
  learning: {
    intuition:
      'Water above an index is min(tallest wall on the left, tallest wall on the right) minus the bar height, and never negative. The tall side is irrelevant: only the shorter maximum can hold water. So when the left wall is shorter than the right wall, the left index can be settled immediately.',
    bruteForce:
      'For each index, walk left to find the tallest wall, then walk right to find the tallest wall, and add max(0, min(left, right) - height[i]). This is correct but O(n²) time, because every index scans the whole array twice.',
    optimized:
      'Keep two pointers and two maxima. If height[left] < height[right], the left maximum is the real limit for index left, so add leftMax - height[left] and move left. Otherwise do the mirror image for right. Each index is visited once: O(n) time, O(1) space.',
    walkthrough: [
      'Start with left = 0, right = n - 1, leftMax = 0, rightMax = 0, total = 0.',
      'Compare height[left] with height[right]. The shorter side decides the water level.',
      'On the shorter side: if the bar is at least the maximum so far, raise the maximum. Otherwise add maximum - bar to the total.',
      'Move that pointer inward. The other side does not matter yet.',
      'Repeat until the pointers meet. The total is the answer.',
    ],
    timeComplexity: 'O(n) — each pointer moves at most n steps.',
    spaceComplexity: 'O(1) extra space; the trace shows a water array per index for learning only.',
    edgeCases: [
      'Empty array or one bar: no water, answer 0.',
      'Monotonic heights: no basin, answer 0.',
      'Flat heights: no water.',
      'Zero-height bars: valid, the gap is filled up to the limiting wall.',
    ],
    commonMistakes: [
      'Comparing the current bars instead of the maximum heights.',
      'Updating the total before the maximum on that side is known.',
      'Using a strict > instead of >= when updating maxima, then reading a stale value.',
      'Forgetting both pointers move even when no water is added.',
    ],
  },
  estimatedMinutes: 25,
  source: '8-week pattern plan · Two Pointers',
  runtime: {
    functionName: 'trap',
    defaultInput: DEFAULT_INPUT,
    parse: (input) => {
      const parsed = parseHeights(input);
      if (!parsed.ok) return fail(parsed.error);
      return { ok: true, args: [parsed.value], preview: previewOf(parsed.value) };
    },
    samples: [
      { label: 'Classic basin', input: DEFAULT_INPUT },
      { label: 'Deep valley', input: '[4, 2, 0, 3, 2, 5]' },
      { label: 'Staircase', input: '[1, 2, 3, 4, 5]' },
      { label: 'Flat top', input: '[3, 3, 3, 3]' },
      { label: 'One bar', input: '[7]' },
    ],
    random: () => {
      const length = 6 + Math.floor(Math.random() * 8);
      const heights = Array.from({ length }, () => Math.floor(Math.random() * 9));
      return `[${heights.join(', ')}]`;
    },
    tests: [
      { name: 'Classic basin', args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { name: 'Deep valley', args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { name: 'Empty array', args: [[]], expected: 0 },
      { name: 'Single bar', args: [[5]], expected: 0 },
      { name: 'Ascending', args: [[1, 2, 3, 4, 5]], expected: 0 },
      { name: 'Hidden: nested basins', args: [[5, 0, 3, 0, 5]], expected: 12, hidden: true },
      { name: 'Hidden: long plateau', args: [[2, 0, 2, 0, 2]], expected: 4, hidden: true },
    ],
  },
  visualization: {
    kind: 'trapping-rain-water',
    title: 'Buildings and water',
    method:
      'Generated from an instrumented two-pointer reference run. Your own code runs separately against the tests.',
    trace: (input) => trapTrace(input) as TraceResult<unknown>,
  },
  code: {
    javascript: [
      { text: '/**' },
      { text: ' * @param {number[]} height' },
      { text: ' * @returns {number}' },
      { text: ' */' },
      { text: 'function trap(height) {' },
      { text: '  // Write your solution here.' },
      { text: '  return 0;' },
      { text: '}' },
    ],
    java: [
      { text: 'class Solution {' },
      { text: '    public int trap(int[] height) {' },
      { text: '        // Write your solution here.' },
      { text: '        return 0;' },
      { text: '    }' },
      { text: '}' },
    ],
  },
  reference: {
    javascript: javascriptCode,
    java: javaCode,
  },
};
