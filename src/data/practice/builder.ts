import type { CodeLine, Difficulty, Problem, TestCase, Topic } from '@/lib/problems/types';
import { slugify } from '@/lib/problems/import';
import { catalogTestCases } from '@/data/practice/test-cases';

/** Pattern-level notes shared by the problems in that pattern. The per-problem
 * intuition and approach stay specific. */
export type PatternKey =
  | 'arrays-hashing'
  | 'two-pointers'
  | 'sliding-window'
  | 'prefix-sum'
  | 'binary-search'
  | 'sorting-intervals'
  | 'stack'
  | 'linked-list'
  | 'backtracking'
  | 'trees'
  | 'heap'
  | 'graphs'
  | 'greedy'
  | 'dynamic-programming'
  | 'trie-bit'
  | 'array-manipulation'
  | 'string-manipulation';

interface PatternNote {
  label: string;
  brute: string;
  edgeCases: string[];
  mistakes: string[];
}

export const PATTERN_NOTES: Record<PatternKey, PatternNote> = {
  'arrays-hashing': {
    label: 'Arrays & Hashing',
    brute: 'Use nested loops, or rescan the array for every value. Correct, but usually O(n²).',
    edgeCases: ['Empty input', 'Duplicate values', 'Large counts or values'],
    mistakes: ['Forgetting duplicates', 'Rebuilding the map for every element'],
  },
  'two-pointers': {
    label: 'Two Pointers',
    brute: 'Check every pair of positions with nested loops: O(n²) time.',
    edgeCases: ['One element', 'All values equal', 'Pointers crossing'],
    mistakes: ['Moving the wrong pointer', 'Forgetting to skip duplicates'],
  },
  'sliding-window': {
    label: 'Sliding Window',
    brute: 'Check every subarray and validate it. Often O(n²) or worse.',
    edgeCases: ['Empty input', 'Window larger than the input', 'All values equal'],
    mistakes: ['Shrinking the window at the wrong time', 'Forgetting to update counts when the window moves'],
  },
  'prefix-sum': {
    label: 'Prefix Sum & Difference Array',
    brute: 'Sum the range again for every query: O(n) per query.',
    edgeCases: ['Single element', 'Negative values', 'Ranges at the array edges'],
    mistakes: ['Using the wrong prefix offset', 'Forgetting the empty prefix zero'],
  },
  'binary-search': {
    label: 'Binary Search',
    brute: 'Scan every candidate in order: O(n) for each check.',
    edgeCases: ['Empty array', 'Target outside the value range', 'Duplicate values'],
    mistakes: ['Skipping the last element with low < high', 'Not moving past mid, which loops forever'],
  },
  'sorting-intervals': {
    label: 'Sorting & Intervals',
    brute: 'Compare every interval with every other interval: O(n²) time.',
    edgeCases: ['Touching intervals', 'One interval', 'Nested intervals'],
    mistakes: ['Comparing ends instead of starts', 'Forgetting to sort first'],
  },
  stack: {
    label: 'Stack & Monotonic Stack',
    brute: 'Rescan the input for every position: O(n²) time.',
    edgeCases: ['Empty structure', 'One element', 'Repeated values'],
    mistakes: ['Popping an empty stack', 'Storing values when the index is needed'],
  },
  'linked-list': {
    label: 'Linked Lists',
    brute: 'Copy the list into an array, change it, then rebuild the links. O(n) extra space.',
    edgeCases: ['Empty list', 'One node', 'Two nodes'],
    mistakes: ['Losing the next node before saving it', 'Forgetting to update the head'],
  },
  backtracking: {
    label: 'Recursion & Backtracking',
    brute: 'Enumerate every candidate choice, then filter the valid results.',
    edgeCases: ['Empty input', 'Duplicate values', 'A single choice'],
    mistakes: ['Forgetting to undo a choice', 'Not pruning invalid branches'],
  },
  trees: {
    label: 'Trees & BST',
    brute: 'Traverse the tree and recompute values at every node: often O(n²).',
    edgeCases: ['Empty tree', 'One node', 'Skewed tree'],
    mistakes: ['Mixing up node values and subtree results', 'Ignoring null children'],
  },
  heap: {
    label: 'Heap / Priority Queue',
    brute: 'Sort all values and pick what you need: O(n log n).',
    edgeCases: ['k equal to n', 'Duplicates', 'Negative values'],
    mistakes: ['Using the wrong heap direction', 'Letting the heap grow past k'],
  },
  graphs: {
    label: 'Graphs',
    brute: 'Repeatedly scan all nodes and edges until nothing changes.',
    edgeCases: ['Disconnected graph', 'Single node', 'Cycles'],
    mistakes: ['Marking a node visited too late', 'Forgetting both directions on an undirected edge'],
  },
  greedy: {
    label: 'Greedy',
    brute: 'Try every choice recursively, then compare the results.',
    edgeCases: ['One element', 'Zero values', 'Input that is already optimal'],
    mistakes: ['Making a local choice without a reason it is safe', 'Skipping the sort that the greedy step needs'],
  },
  'dynamic-programming': {
    label: 'Dynamic Programming',
    brute: 'Try all choices recursively and recompute the same subproblems: exponential time.',
    edgeCases: ['Zero or one element', 'Impossible target', 'Negative values'],
    mistakes: ['Using the wrong base case', 'Filling the table in the wrong order'],
  },
  'trie-bit': {
    label: 'Trie & Bit Manipulation',
    brute: 'Compare every stored word, or every pair of numbers.',
    edgeCases: ['Empty structure', 'Single word', 'Duplicate words'],
    mistakes: ['Forgetting the end-of-word marker', 'Using signed shifts in bit operations'],
  },
  'array-manipulation': {
    label: 'Array Manipulation',
    brute: 'Build a new array and copy the result back: O(n) extra space.',
    edgeCases: ['Empty array', 'One element', 'Repeated values'],
    mistakes: ['Overwriting values before reading them', 'Forgetting the wrap-around index'],
  },
  'string-manipulation': {
    label: 'String Manipulation',
    brute: 'Build every candidate string and compare characters: often O(n²).',
    edgeCases: ['Empty string', 'Spaces and punctuation', 'Repeated characters'],
    mistakes: ['Ignoring case or symbols', 'Using the wrong bound when scanning'],
  },
};

export interface CatalogEntry {
  title: string;
  difficulty: Difficulty;
  topics: Topic[];
  pattern: PatternKey;
  summary: string;
  description: string;
  input: string;
  output: string;
  /** Function name invoked by the automated tests. */
  fn: string;
  /** Parameter names, in order. */
  params: string;
  /** Example arguments, as a JSON array. */
  exampleArgs: unknown[];
  exampleOut: string;
  intuition: string;
  approach: string;
  time: string;
  space: string;
  minutes?: number;
}

const line = (text: string): CodeLine => ({ text });

function comparisonFor(fn: string): Pick<TestCase, 'comparison'> {
  if (['groupAnagrams', 'threeSum', 'subsets', 'subsetsWithDup', 'combinationSum', 'combinationSum2'].includes(fn)) {
    return { comparison: 'unordered-groups' };
  }
  if (['topKFrequent', 'permute', 'permuteUnique', 'generateParenthesis', 'solveNQueens', 'kClosest', 'pacificAtlantic'].includes(fn)) {
    return { comparison: 'unordered' };
  }
  if (fn === 'longestPalindrome') return { comparison: 'longest-palindrome' };
  if (fn === 'findOrder') return { comparison: 'course-order' };
  if (fn === 'findPeakElement') return { comparison: 'peak-index' };
  return {};
}

function starterJavaScript(entry: CatalogEntry): CodeLine[] {
  return [
    line('/**'),
    line(` * ${entry.params.split(',').map((p) => p.trim()).filter(Boolean).join(', ')}`),
    line(` * @returns the answer for ${entry.title}`),
    line(' */'),
    line(`function ${entry.fn}(${entry.params}) {`),
    line('  // Write your solution here.'),
    line('}'),
  ];
}

function starterJava(entry: CatalogEntry): CodeLine[] {
  return [
    line('class Solution {'),
    line(`    // Implement ${entry.fn}(${entry.params}).`),
    line('    // Java execution is not configured in this lab; write your solution here for reference.'),
    line(`    public Object ${entry.fn}(${entry.params}) {`),
    line('        return null;'),
    line('    }'),
    line('}'),
  ];
}

/**
 * Build the catalog problem from compact metadata. These problems are practice
 * problems: they have a function signature, a starter file and an automated
 * example test and additional cases.
 */
export function buildCatalog(entries: CatalogEntry[]): Problem[] {
  return entries.map((entry) => {
    const note = PATTERN_NOTES[entry.pattern];
    const exampleInput = entry.exampleArgs
      .map((value, i) => {
        const name = entry.params.split(',')[i]?.trim() ?? `arg${i + 1}`;
        return `${name} = ${JSON.stringify(value)}`;
      })
      .join(', ');
    let expected: unknown;
    try {
      expected = JSON.parse(entry.exampleOut);
    } catch {
      throw new Error(`Practice problem "${entry.title}" must have a JSON exampleOut to create its example test.`);
    }
    const extraCases = catalogTestCases[entry.fn];
    if (!extraCases?.length) {
      throw new Error(`Practice problem "${entry.title}" needs additional test cases.`);
    }

    return {
      id: slugify(entry.title),
      number: 0,
      slug: slugify(entry.title),
      title: entry.title,
      difficulty: entry.difficulty,
      topics: entry.topics,
      summary: entry.summary,
      description: entry.description,
      inputFormat: entry.input,
      outputFormat: entry.output,
      constraints: ['Follow the original problem statement limits.'],
      examples: [{ input: exampleInput, output: entry.exampleOut }],
      hints: [
        `Brute force first: ${note.brute}`,
        `Key observation: ${entry.intuition}`,
        `Optimized approach: ${entry.approach}`,
      ],
      learning: {
        intuition: entry.intuition,
        bruteForce: note.brute,
        optimized: entry.approach,
        walkthrough: [
          `Read the input carefully: ${entry.input}`,
          `Brute force: ${note.brute}`,
          `Remove the repeated work: ${entry.approach}`,
          `Return the result: ${entry.output}`,
        ],
        timeComplexity: entry.time,
        spaceComplexity: entry.space,
        edgeCases: note.edgeCases,
        commonMistakes: note.mistakes,
      },
      runtime: {
        functionName: entry.fn,
        defaultInput: '',
        samples: [],
        random: () => '',
        tests: [
          { name: 'Example', args: entry.exampleArgs, expected, ...comparisonFor(entry.fn) } satisfies TestCase,
          ...extraCases.map(([args, expected], index): TestCase => ({
            name: `Additional case ${index + 1}`,
            args,
            expected,
            hidden: true,
            ...comparisonFor(entry.fn),
          })),
        ],
        parse: () => ({
          ok: false,
          error: 'This problem runs against its configured test cases.',
        }),
        executionNote: 'Run tests checks the example and additional hidden cases.',
      },
      code: {
        javascript: starterJavaScript(entry),
        java: starterJava(entry),
      },
      reference: {
        javascript: [line('// No reference trace for this problem yet.')],
        java: [line('// No reference trace for this problem yet.')],
      },
      estimatedMinutes: entry.minutes ?? 15,
      source: `8-week pattern plan · ${note.label}`,
    };
  });
}
