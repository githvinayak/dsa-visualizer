import type { Problem } from '@/lib/problems/types';
import type { TraceResult, TraceStep } from '@/lib/trace/types';
import { fail, parseIntList, previewOf } from '@/lib/problems/parse';

export interface ReverseListState {
  values: number[];
  /** Current `next` pointer of each node, by node index. */
  next: (number | null)[];
  prev: number | null;
  curr: number | null;
  nextNode: number | null;
  done: boolean;
}

type Step = TraceStep<ReverseListState>;

const DEFAULT_INPUT = '[1, 2, 3, 4, 5]';

function parseInput(input: string) {
  return parseIntList(input, { minLength: 0, maxLength: 12, min: -999, max: 999 });
}

export function reverseListTrace(input: string): TraceResult<ReverseListState> {
  const parsed = parseInput(input);
  if (!parsed.ok) return { steps: [], result: parsed.error };

  const values = parsed.value;
  const next: (number | null)[] = values.map((_, i) => (i + 1 < values.length ? i + 1 : null));
  let prev: number | null = null;
  let curr: number | null = values.length > 0 ? 0 : null;
  let nextNode: number | null = null;
  let done = false;
  const steps: Step[] = [];

  const snapshot = (): ReverseListState => ({
    values: [...values],
    next: [...next],
    prev,
    curr,
    nextNode,
    done,
  });

  const push = (lineKey: string, operation: Step['operation'], explanation: string) => {
    steps.push({
      lineKey,
      operation,
      explanation,
      variables: {
        prev: prev === null ? 'null' : prev,
        curr: curr === null ? 'null' : curr,
        next: nextNode === null ? 'null' : nextNode,
      },
      state: snapshot(),
    });
  };

  push(
    'init',
    'init',
    values.length
      ? `Start with prev = null and curr at node ${curr}, which holds ${values[0]}.`
      : 'The list is empty. There is nothing to reverse.',
  );

  while (curr !== null) {
    push('loop', 'visit', `Process node ${curr} (value ${values[curr]}).`);

    nextNode = next[curr];
    push(
      'save',
      'compute',
      nextNode === null
        ? `Save nextNode = null. Node ${curr} was the last node.`
        : `Save nextNode = node ${nextNode} (value ${values[nextNode]}) before the link changes.`,
    );

    next[curr] = prev;
    push(
      'reverse',
      'swap',
      `Point node ${curr}.next to ${prev === null ? 'null' : `node ${prev}`}. The link now points backwards.`,
    );

    prev = curr;
    curr = nextNode;
    nextNode = null;
    push(
      'advance',
      'move',
      curr === null ? 'Advance: curr is null, so the loop ends.' : `Advance: prev = node ${prev}, curr = node ${curr}.`,
    );
  }

  done = true;
  push(
    'return',
    'complete',
    `prev points at node ${prev}, which is the new head. Return it. The list is reversed in place.`,
  );

  return {
    steps,
    result: values.length ? `[${[...values].reverse().join(', ')}]` : '[]',
  };
}

const jsReference = [
  { key: 'signature', text: 'function reverseList(head) {' },
  { key: 'init', text: '  let prev = null;' },
  { text: '  let curr = head;' },
  { text: '' },
  { key: 'loop', text: '  while (curr !== null) {' },
  { key: 'save', text: '    const nextNode = curr.next;' },
  { key: 'reverse', text: '    curr.next = prev;' },
  { key: 'advance', text: '    prev = curr;' },
  { text: '    curr = nextNode;' },
  { text: '  }' },
  { text: '' },
  { key: 'return', text: '  return prev;' },
  { text: '}' },
];

const javaReference = [
  { key: 'signature', text: 'public ListNode reverseList(ListNode head) {' },
  { key: 'init', text: '    ListNode prev = null;' },
  { text: '    ListNode curr = head;' },
  { text: '' },
  { key: 'loop', text: '    while (curr != null) {' },
  { key: 'save', text: '        ListNode nextNode = curr.next;' },
  { key: 'reverse', text: '        curr.next = prev;' },
  { key: 'advance', text: '        prev = curr;' },
  { text: '        curr = nextNode;' },
  { text: '    }' },
  { text: '' },
  { key: 'return', text: '    return prev;' },
  { text: '}' },
];

export const reverseLinkedList: Problem = {
  id: 'reverse-linked-list',
  number: 6,
  slug: 'reverse-linked-list',
  title: 'Reverse Linked List',
  difficulty: 'easy',
  topics: ['linked-lists'],
  summary: 'Three pointers turn every link backward without losing the rest of the list.',
  description:
    'Given the head of a singly linked list, reverse the list and return the new head. The playground accepts the list values in order and shows the links as node indices.',
  inputFormat: 'The list values in order, for example [1, 2, 3, 4, 5].',
  outputFormat: 'The reversed list values.',
  constraints: ['0 ≤ n ≤ 12 in the playground', '-999 ≤ value ≤ 999'],
  examples: [
    { input: '[1, 2, 3, 4, 5]', output: '[5, 4, 3, 2, 1]' },
    { input: '[1, 2]', output: '[2, 1]' },
    { input: '[]', output: '[]' },
  ],
  hints: [
    'If you change curr.next, you lose the rest of the list. Save it first.',
    'You need three references: previous, current and next.',
    'When the loop ends, prev is the new head.',
  ],
  learning: {
    intuition:
      'Walk the list and turn each arrow around. Keep a reference to the next node before you overwrite the link, or the rest of the list is lost.',
    bruteForce:
      'Copy the values into an array, reverse the array, and write the values back into the nodes. O(n) time and O(n) space, and it changes values instead of links.',
    optimized:
      'Use prev = null, curr = head. For each node: save next, set curr.next = prev, then advance both. O(n) time, O(1) space. The links themselves are reversed.',
    walkthrough: [
      'Start with prev = null and curr = head.',
      'Save next = curr.next before changing any link.',
      'Set curr.next = prev.',
      'Move prev to curr and curr to next.',
      'Return prev when curr becomes null.',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    edgeCases: [
      'Empty list: return null.',
      'Single node: its next becomes null.',
      'Two nodes: the head and tail swap roles.',
      'A cycle is not supported by this solution.',
    ],
    commonMistakes: [
      'Saving next after changing curr.next.',
      'Returning curr instead of prev.',
      'Forgetting that the old head must now point to null.',
    ],
  },
  estimatedMinutes: 12,
  source: '8-week pattern plan · Linked Lists',
  runtime: {
    functionName: 'reverseList',
    defaultInput: DEFAULT_INPUT,
    parse: (input) => {
      const parsed = parseInput(input);
      if (!parsed.ok) return fail(parsed.error);
      return { ok: true, args: [parsed.value], preview: previewOf(parsed.value) };
    },
    executionNote:
      'The test harness passes an array of values and compares the reversed array, so write reverseList over an array here. The reference code shows the real pointer version.',
    samples: [
      { label: 'Five nodes', input: DEFAULT_INPUT },
      { label: 'Two nodes', input: '[1, 2]' },
      { label: 'Empty', input: '[]' },
      { label: 'One node', input: '[9]' },
    ],
    random: () => {
      const length = 3 + Math.floor(Math.random() * 6);
      return `[${Array.from({ length }, (_, i) => i + 1).join(', ')}]`;
    },
    tests: [
      { name: 'Five nodes', args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
      { name: 'Two nodes', args: [[1, 2]], expected: [2, 1] },
      { name: 'Empty', args: [[]], expected: [] },
      { name: 'One node', args: [[9]], expected: [9] },
      { name: 'Hidden: repeated values', args: [[2, 2, 3]], expected: [3, 2, 2], hidden: true },
    ],
  },
  visualization: {
    kind: 'linked-list-reverse',
    title: 'Pointer reversal',
    method: 'Generated from an instrumented iterative pointer reversal.',
    trace: (input) => reverseListTrace(input) as TraceResult<unknown>,
  },
  code: {
    javascript: [
      { text: '/**' },
      { text: ' * @param {number[]} values — list values in order' },
      { text: ' * @returns {number[]}' },
      { text: ' */' },
      { text: 'function reverseList(values) {' },
      { text: '  // Write your solution here.' },
      { text: '  return values;' },
      { text: '}' },
    ],
    java: [
      { text: 'class Solution {' },
      { text: '    public ListNode reverseList(ListNode head) {' },
      { text: '        // Write your solution here.' },
      { text: '        return head;' },
      { text: '    }' },
      { text: '}' },
    ],
  },
  reference: { javascript: jsReference, java: javaReference },
};
