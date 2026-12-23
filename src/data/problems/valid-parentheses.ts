import type { Problem } from '@/lib/problems/types';
import type { TraceResult, TraceStep } from '@/lib/trace/types';
import { fail, previewOf } from '@/lib/problems/parse';

export interface ParenState {
  chars: string[];
  index: number | null;
  stack: string[];
  status: 'idle' | 'ok' | 'invalid';
  message: string;
  matchedAt: number | null;
}

type Step = TraceStep<ParenState>;

const DEFAULT_INPUT = '"{([])}"';

const PAIRS: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

function parseInput(input: string) {
  const trimmed = input.trim();
  const inner =
    (trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))
      ? trimmed.slice(1, -1)
      : trimmed;
  if (!inner) return fail('Enter a bracket string, for example "{([])}". An empty string is valid input only when quoted as "".');
  if (!/^[()[\]{}]+$/.test(inner)) return fail('Use only the characters ( ) [ ] { }.');
  if (inner.length > 32) return fail('Keep the string to 32 characters or fewer.');
  return { ok: true as const, chars: inner.split('') };
}

export function parenTrace(input: string): TraceResult<ParenState> {
  const parsed = parseInput(input);
  if (!parsed.ok) return { steps: [], result: parsed.error };

  const chars = parsed.chars;
  const stack: string[] = [];
  const steps: Step[] = [];
  let index: number | null = 0;
  let status: ParenState['status'] = 'idle';
  let message = 'Ready.';
  let matchedAt: number | null = null;

  const snapshot = (): ParenState => ({
    chars: [...chars],
    index,
    stack: [...stack],
    status,
    message,
    matchedAt,
  });

  const push = (lineKey: string, operation: Step['operation'], explanation: string) => {
    steps.push({
      lineKey,
      operation,
      explanation,
      variables: {
        index: index ?? '-',
        char: index === null ? '-' : chars[index] ?? '-',
        stack: stack.length ? stack.join(' ') : 'empty',
        depth: stack.length,
      },
      state: snapshot(),
    });
  };

  push('init', 'init', 'Start with an empty stack. A closing bracket must match the bracket on top of the stack.',);

  for (let i = 0; i < chars.length; i += 1) {
    index = i;
    matchedAt = null;
    const char = chars[i];
    push('loop', 'visit', `Read character ${i}: "${char}".`);

    if (char in PAIRS) {
      const expected = PAIRS[char];
      const top = stack[stack.length - 1];
      if (top === expected) {
        stack.pop();
        matchedAt = i;
        status = 'ok';
        push('match', 'pop', `"${char}" closes "${top}". Pop it. Stack depth is now ${stack.length}.`);
      } else {
        status = 'invalid';
        push(
          'mismatch',
          'compare',
          top === undefined
            ? `"${char}" needs a "${expected}" on the stack, but the stack is empty. The string is invalid.`
            : `"${char}" needs a "${expected}", but the top of the stack is "${top}". The string is invalid.`,
        );
        break;
      }
    } else {
      stack.push(char);
      status = 'ok';
      push('push', 'push', `"${char}" is an opening bracket. Push it. Stack depth is now ${stack.length}.`);
    }
  }

  index = null;
  const valid = status === 'ok' && stack.length === 0;
  status = valid ? 'ok' : 'invalid';
  push(
    'return',
    'complete',
    valid
      ? 'The stack is empty at the end, so every bracket was matched. Return true.'
      : stack.length > 0
        ? `The input ended with ${stack.length} unmatched bracket${stack.length === 1 ? '' : 's'} on the stack. Return false.`
        : 'A closing bracket did not match. Return false.',
  );

  return { steps, result: valid ? 'true' : 'false' };
}

const jsReference = [
  { key: 'signature', text: 'function isValid(s) {' },
  { key: 'init', text: '  const stack = [];' },
  { text: "  const pairs = { ')': '(', ']': '[', '}': '{' };" },
  { text: '' },
  { key: 'loop', text: '  for (const char of s) {' },
  { key: 'match', text: '    if (pairs[char]) {' },
  { key: 'mismatch', text: '      if (stack.pop() !== pairs[char]) return false;' },
  { text: '    } else {' },
  { key: 'push', text: '      stack.push(char);' },
  { text: '    }' },
  { text: '  }' },
  { text: '' },
  { key: 'return', text: '  return stack.length === 0;' },
  { text: '}' },
];

const javaReference = [
  { key: 'signature', text: 'public boolean isValid(String s) {' },
  { key: 'init', text: '    Deque<Character> stack = new ArrayDeque<>();' },
  { text: '' },
  { key: 'loop', text: '    for (char c : s.toCharArray()) {' },
  { key: 'match', text: '        if (c == \')\' || c == \']\' || c == \'}\') {' },
  { text: '            char need = c == \')\' ? \'(\' : c == \']\' ? \'[\' : \'{\';' },
  { key: 'mismatch', text: '            if (stack.isEmpty() || stack.pop() != need) return false;' },
  { text: '        } else {' },
  { key: 'push', text: '            stack.push(c);' },
  { text: '        }' },
  { text: '    }' },
  { text: '' },
  { key: 'return', text: '    return stack.isEmpty();' },
  { text: '}' },
];

export const validParentheses: Problem = {
  id: 'valid-parentheses',
  number: 4,
  slug: 'valid-parentheses',
  title: 'Valid Parentheses',
  difficulty: 'easy',
  topics: ['stacks', 'strings'],
  summary: 'A stack matches every closing bracket with the nearest open one.',
  description:
    'Given a string that contains only the characters ( ) [ ] { }, decide if the brackets are valid. Brackets must close in the correct order, and every opening bracket needs a matching closing bracket.',
  inputFormat: 'A string of bracket characters in quotes.',
  outputFormat: 'true or false.',
  constraints: ['1 ≤ s.length ≤ 32 in the playground', 's contains only bracket characters'],
  examples: [
    { input: '"{([])}"', output: 'true' },
    { input: '"{[}]"', output: 'false' },
    { input: '"("', output: 'false' },
  ],
  hints: [
    'The most recent opening bracket must close first. Which data structure provides that order?',
    'Push opening brackets. For a closing bracket, compare it with the top of the stack.',
    'At the end, the stack must be empty.',
  ],
  learning: {
    intuition:
      'Brackets nest. The last bracket opened must be the first bracket closed. A stack keeps exactly that order: push openings, pop on a match.',
    bruteForce:
      'Repeatedly remove every adjacent pair "()", "[]" and "{}" until nothing changes. The string is valid when it becomes empty. Correct, but each removal pass costs O(n²) in the worst case.',
    optimized:
      'Scan once. Push an opening bracket. For a closing bracket, check the top of the stack and pop it; if the top does not match, return false. At the end, return true only when the stack is empty. O(n) time, O(n) space.',
    walkthrough: [
      'Create an empty stack.',
      'For each character: push it when it opens a pair.',
      'For a closing character: the stack must be non-empty and the top must be the matching opener. Pop it.',
      'After the scan, the answer is true only if the stack is empty.',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) in the worst case, for example "((((((".',
    edgeCases: [
      'A closing bracket arrives with an empty stack.',
      'The string ends with unclosed open brackets.',
      'One type closes while another is on top, for example "([)]".',
      'A single opening bracket.',
    ],
    commonMistakes: [
      'Popping without checking for an empty stack.',
      'Forgetting the final stack-empty check, so "(((" passes.',
      'Comparing the closing bracket with the wrong opener.',
    ],
  },
  estimatedMinutes: 10,
  source: '8-week pattern plan · Stack & Monotonic Stack',
  runtime: {
    functionName: 'isValid',
    defaultInput: DEFAULT_INPUT,
    parse: (input) => {
      const parsed = parseInput(input);
      if (!parsed.ok) return fail(parsed.error);
      return { ok: true, args: [parsed.chars.join('')], preview: previewOf(parsed.chars.join('')) };
    },
    samples: [
      { label: 'Nested', input: DEFAULT_INPUT },
      { label: 'Wrong order', input: '"{[}]"' },
      { label: 'Unclosed', input: '"("' },
      { label: 'Sequential', input: '"()[]{}"' },
    ],
    random: () => {
      const sets = ['()', '[]', '{}', '([{}])', '{[', ')]', '('];
      const chosen = sets[Math.floor(Math.random() * sets.length)];
      return `"${chosen}"`;
    },
    tests: [
      { name: 'Nested', args: ['{([])}'], expected: true },
      { name: 'Wrong order', args: ['{[}]'], expected: false },
      { name: 'Unclosed', args: ['('], expected: false },
      { name: 'Sequential', args: ['()[]{}'], expected: true },
      { name: 'Empty string', args: [''], expected: true },
      { name: 'Hidden: closing first', args: [')'], expected: false, hidden: true },
    ],
  },
  visualization: {
    kind: 'stack-matching',
    title: 'Bracket stack',
    method: 'Generated from an instrumented stack reference run.',
    trace: (input) => parenTrace(input) as TraceResult<unknown>,
  },
  code: {
    javascript: [
      { text: '/**' },
      { text: ' * @param {string} s' },
      { text: ' * @returns {boolean}' },
      { text: ' */' },
      { text: 'function isValid(s) {' },
      { text: '  // Write your solution here.' },
      { text: '  return false;' },
      { text: '}' },
    ],
    java: [
      { text: 'class Solution {' },
      { text: '    public boolean isValid(String s) {' },
      { text: '        // Write your solution here.' },
      { text: '        return false;' },
      { text: '    }' },
      { text: '}' },
    ],
  },
  reference: { javascript: jsReference, java: javaReference },
};
