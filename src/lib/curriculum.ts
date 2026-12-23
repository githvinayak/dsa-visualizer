/**
 * The 8-week pattern-wise DSA plan, exactly as the PDF lists it.
 *
 * This file is the single source of truth for curriculum order. It stores
 * placements (pattern -> ordered slugs). A problem that appears in more than
 * one pattern in the PDF appears in each of those patterns, in the same order.
 * Do not add, remove, rename or reorder anything here without changing the PDF.
 */

export interface CurriculumPatternData {
  /** Stable pattern id, used in URLs such as /problems?pattern=two-pointers. */
  id: string;
  /** 1-based pattern number from the PDF. */
  number: number;
  /** Exact PDF pattern heading. */
  title: string;
  /** Ordered problem slugs, exactly as the PDF lists them. */
  slugs: string[];
}

export const CURRICULUM: CurriculumPatternData[] = [
  {
    id: 'arrays-hashing',
    number: 1,
    title: 'Arrays & Hashing',
    slugs: [
      'two-sum',
      'contains-duplicate',
      'valid-anagram',
      'group-anagrams',
      'top-k-frequent-elements',
      'product-of-array-except-self',
      'best-time-to-buy-and-sell-stock',
      'maximum-subarray',
      'longest-consecutive-sequence',
      'majority-element',
    ],
  },
  {
    id: 'two-pointers',
    number: 2,
    title: 'Two Pointers',
    slugs: [
      'valid-palindrome',
      'two-sum-ii-input-array-is-sorted',
      '3sum',
      'container-with-most-water',
      'remove-duplicates-from-sorted-array',
      'move-zeroes',
      'sort-colors',
      'trapping-rain-water',
    ],
  },
  {
    id: 'sliding-window',
    number: 3,
    title: 'Sliding Window',
    slugs: [
      'maximum-average-subarray-i',
      'permutation-in-string',
      'longest-substring-without-repeating-characters',
      'minimum-size-subarray-sum',
      'fruit-into-baskets',
      'longest-repeating-character-replacement',
      'minimum-window-substring',
      'sliding-window-maximum',
    ],
  },
  {
    id: 'prefix-sum',
    number: 4,
    title: 'Prefix Sum & Difference Array',
    slugs: [
      'range-sum-query-immutable',
      'find-pivot-index',
      'subarray-sum-equals-k',
      'contiguous-array',
      'corporate-flight-bookings',
    ],
  },
  {
    id: 'binary-search',
    number: 5,
    title: 'Binary Search',
    slugs: [
      'binary-search',
      'search-insert-position',
      'find-first-and-last-position-of-element-in-sorted-array',
      'search-in-rotated-sorted-array',
      'find-minimum-in-rotated-sorted-array',
      'find-peak-element',
      'koko-eating-bananas',
      'capacity-to-ship-packages-within-d-days',
    ],
  },
  {
    id: 'sorting-intervals',
    number: 6,
    title: 'Sorting & Intervals',
    slugs: [
      'merge-intervals',
      'insert-interval',
      'non-overlapping-intervals',
      'meeting-rooms',
      'meeting-rooms-ii',
      'minimum-number-of-arrows-to-burst-balloons',
    ],
  },
  {
    id: 'stack-monotonic-stack',
    number: 7,
    title: 'Stack & Monotonic Stack',
    slugs: [
      'valid-parentheses',
      'min-stack',
      'evaluate-reverse-polish-notation',
      'daily-temperatures',
      'next-greater-element-i',
      'largest-rectangle-in-histogram',
      'online-stock-span',
    ],
  },
  {
    id: 'linked-lists',
    number: 8,
    title: 'Linked Lists',
    slugs: [
      'reverse-linked-list',
      'reverse-linked-list-ii',
      'merge-two-sorted-lists',
      'linked-list-cycle',
      'linked-list-cycle-ii',
      'remove-nth-node-from-end-of-list',
      'reorder-list',
      'add-two-numbers',
    ],
  },
  {
    id: 'recursion-backtracking',
    number: 9,
    title: 'Recursion & Backtracking',
    slugs: [
      'subsets',
      'subsets-ii',
      'permutations',
      'permutations-ii',
      'combination-sum',
      'combination-sum-ii',
      'generate-parentheses',
      'word-search',
      'n-queens',
    ],
  },
  {
    id: 'trees-bst',
    number: 10,
    title: 'Trees & BST',
    slugs: [
      'maximum-depth-of-binary-tree',
      'invert-binary-tree',
      'binary-tree-level-order-traversal',
      'diameter-of-binary-tree',
      'balanced-binary-tree',
      'path-sum',
      'binary-tree-right-side-view',
      'validate-binary-search-tree',
      'kth-smallest-element-in-a-bst',
      'lowest-common-ancestor-of-a-bst',
      'lowest-common-ancestor-of-a-binary-tree',
      'construct-binary-tree-from-preorder-and-inorder-traversal',
      'binary-tree-maximum-path-sum',
    ],
  },
  {
    id: 'heap-priority-queue',
    number: 11,
    title: 'Heap / Priority Queue',
    slugs: [
      'kth-largest-element-in-an-array',
      'top-k-frequent-elements',
      'k-closest-points-to-origin',
      'find-median-from-data-stream',
      'task-scheduler',
    ],
  },
  {
    id: 'graphs',
    number: 12,
    title: 'Graphs',
    slugs: [
      'number-of-islands',
      'max-area-of-island',
      'clone-graph',
      'rotting-oranges',
      'course-schedule',
      'course-schedule-ii',
      'number-of-connected-components-in-an-undirected-graph',
      'graph-valid-tree',
      'pacific-atlantic-water-flow',
      'network-delay-time',
    ],
  },
  {
    id: 'greedy',
    number: 13,
    title: 'Greedy',
    slugs: ['jump-game', 'jump-game-ii', 'gas-station', 'partition-labels', 'candy', 'non-overlapping-intervals'],
  },
  {
    id: 'dynamic-programming',
    number: 14,
    title: 'Dynamic Programming',
    slugs: [
      'climbing-stairs',
      'min-cost-climbing-stairs',
      'house-robber',
      'house-robber-ii',
      'coin-change',
      'combination-sum-iv',
      'longest-increasing-subsequence',
      'partition-equal-subset-sum',
      'unique-paths',
      'minimum-path-sum',
      'longest-common-subsequence',
      'edit-distance',
      'word-break',
      'decode-ways',
    ],
  },
  {
    id: 'trie-bit-manipulation',
    number: 15,
    title: 'Trie & Bit Manipulation',
    slugs: [
      'implement-trie-prefix-tree',
      'design-add-and-search-words-data-structure',
      'maximum-xor-of-two-numbers-in-an-array',
      'single-number',
      'number-of-1-bits',
      'counting-bits',
    ],
  },
  {
    id: 'array-manipulation',
    number: 16,
    title: 'Array Manipulation',
    slugs: [
      'rotate-array',
      'remove-element',
      'remove-duplicates-from-sorted-array-ii',
      'move-zeroes',
      'missing-number',
      'find-all-numbers-disappeared-in-an-array',
      'find-the-duplicate-number',
      'first-missing-positive',
      'sort-colors',
      'next-permutation',
      'set-matrix-zeroes',
      'spiral-matrix',
      'rotate-image',
      'maximum-product-subarray',
    ],
  },
  {
    id: 'string-manipulation',
    number: 17,
    title: 'String Manipulation',
    slugs: [
      'reverse-string',
      'reverse-words-in-a-string',
      'valid-palindrome',
      'valid-palindrome-ii',
      'longest-common-prefix',
      'find-the-index-of-the-first-occurrence-in-a-string',
      'implement-strstr-kmp',
      'string-to-integer-atoi',
      'valid-anagram',
      'group-anagrams',
      'isomorphic-strings',
      'word-pattern',
      'ransom-note',
      'longest-palindromic-substring',
      'palindromic-substrings',
      'count-and-say',
      'decode-string',
      'integer-to-roman',
      'roman-to-integer',
      'multiply-strings',
    ],
  },
];

/** The PDF's eight-week pacing guide. It does not change the pattern order. */
export interface CurriculumWeek {
  week: number;
  title: string;
  items: string;
  patternIds: string[];
}

export const CURRICULUM_WEEKS: CurriculumWeek[] = [
  { week: 1, title: 'Week 1', items: 'Arrays & Hashing; Two Pointers', patternIds: ['arrays-hashing', 'two-pointers'] },
  {
    week: 2,
    title: 'Week 2',
    items: 'Sliding Window; Prefix Sum & Difference Array; Binary Search',
    patternIds: ['sliding-window', 'prefix-sum', 'binary-search'],
  },
  {
    week: 3,
    title: 'Week 3',
    items: 'Sorting & Intervals; Stack & Monotonic Stack; Linked Lists',
    patternIds: ['sorting-intervals', 'stack-monotonic-stack', 'linked-lists'],
  },
  { week: 4, title: 'Week 4', items: 'Recursion & Backtracking', patternIds: ['recursion-backtracking'] },
  {
    week: 5,
    title: 'Week 5',
    items: 'Trees & BST; Heap / Priority Queue',
    patternIds: ['trees-bst', 'heap-priority-queue'],
  },
  { week: 6, title: 'Week 6', items: 'Graphs', patternIds: ['graphs'] },
  {
    week: 7,
    title: 'Week 7',
    items: 'Greedy; Dynamic Programming foundations',
    patternIds: ['greedy', 'dynamic-programming'],
  },
  {
    week: 8,
    title: 'Week 8',
    items: 'Advanced Dynamic Programming; Trie & Bit Manipulation; Array Manipulation; String Manipulation; mixed assessment',
    patternIds: ['dynamic-programming', 'trie-bit-manipulation', 'array-manipulation', 'string-manipulation'],
  },
];

/** Daily study structure from the PDF. */
export const DAILY_STUDY = [
  { activity: 'Concept and recognition', minutes: '20–30 minutes' },
  { activity: 'Independent problem solving', minutes: '60–90 minutes' },
  { activity: 'Analysis and complexity', minutes: '20–30 minutes' },
  { activity: 'Revision', minutes: '20–30 minutes' },
];

/** Working rules from the PDF. */
export const WORKING_RULES = [
  'Use JavaScript as the primary implementation track of this plan.',
  'Attempt problems before viewing optimized solutions.',
  'Spend roughly 25–40 minutes on a problem before taking a hint.',
  'Ask for hints before you open the complete solution.',
  'Explain the brute force first. Then name the bottleneck and derive the optimization.',
  'Keep a mistake log: wrong assumptions, missed observations, implementation bugs, edge cases and complexity errors.',
  'Do not count a problem as mastered just because you understood someone else’s explanation.',
];

/** Revision schedule from the PDF. `day` is days after the first solve. */
export const REVISION_STEPS = [
  { day: 0, label: 'Day 0', task: 'Initial learning' },
  { day: 2, label: 'Day 2', task: 'Recall' },
  { day: 7, label: 'Day 7', task: 'Independent implementation' },
  { day: 14, label: 'Day 14', task: 'Variation test' },
  { day: 30, label: 'Day 30', task: 'Retention check' },
];

/** Pattern mastery checklist from the PDF. Completing questions does not tick these. */
export const MASTERY_SKILLS = [
  { id: 'identify', label: 'I can identify when this pattern applies to an unfamiliar problem.' },
  { id: 'brute-force', label: 'I can explain the brute-force approach first.' },
  { id: 'derive', label: 'I can derive the optimized approach without memorizing code.' },
  { id: 'implement', label: 'I can implement the solution independently.' },
  { id: 'complexity', label: 'I can explain the time and space complexity.' },
  { id: 'edge-cases', label: 'I can list edge cases before I run the code.' },
  { id: 'variation', label: 'I can solve an unseen variation using this pattern.' },
];
