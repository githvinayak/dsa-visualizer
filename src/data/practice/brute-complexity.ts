/**
 * Brute-force complexity for each question in the PDF curriculum.
 *
 * Each entry describes the simple brute-force method for that question (nested
 * loops, checking every candidate, plain recursion without memo, copying into
 * an array). Values are per question, not per pattern.
 *
 * `estimated: true` marks values that depend on the input or on the chosen
 * brute-force variant. Values without the flag follow directly from the simple
 * brute-force method stated in the question's "Brute force" text.
 *
 * Notation: n, m = input sizes (array length, string length, node count, rows
 * and columns); k, L, b, V, E, h are named in the value itself where needed.
 */
export interface BruteComplexity {
  time: string;
  space: string;
  estimated?: boolean;
}

export const BRUTE_COMPLEXITY_BY_SLUG: Record<string, BruteComplexity> = {
  // Pattern 1 · Arrays & Hashing
  'two-sum': { time: 'O(n²)', space: 'O(1)' },
  'contains-duplicate': { time: 'O(n²)', space: 'O(1)' },
  'valid-anagram': { time: 'O(n log n)', space: 'O(n)' },
  'group-anagrams': { time: 'O(n² · k log k)', space: 'O(k)', estimated: true },
  'top-k-frequent-elements': { time: 'O(n log n)', space: 'O(n)' },
  'product-of-array-except-self': { time: 'O(n²)', space: 'O(1)' },
  'best-time-to-buy-and-sell-stock': { time: 'O(n²)', space: 'O(1)' },
  'maximum-subarray': { time: 'O(n²)', space: 'O(1)' },
  'longest-consecutive-sequence': { time: 'O(n²)', space: 'O(n)' },
  'majority-element': { time: 'O(n²)', space: 'O(1)' },

  // Pattern 2 · Two Pointers
  'valid-palindrome': { time: 'O(n)', space: 'O(n)' },
  'two-sum-ii-input-array-is-sorted': { time: 'O(n²)', space: 'O(1)' },
  '3sum': { time: 'O(n³)', space: 'O(1)' },
  'container-with-most-water': { time: 'O(n²)', space: 'O(1)' },
  'remove-duplicates-from-sorted-array': { time: 'O(n²)', space: 'O(1)' },
  'move-zeroes': { time: 'O(n)', space: 'O(n)' },
  'sort-colors': { time: 'O(n log n)', space: 'O(1)' },
  'trapping-rain-water': { time: 'O(n²)', space: 'O(1)' },

  // Pattern 3 · Sliding Window
  'maximum-average-subarray-i': { time: 'O(n · k)', space: 'O(1)' },
  'permutation-in-string': { time: 'O(n · m)', space: 'O(n)' },
  'longest-substring-without-repeating-characters': { time: 'O(n³)', space: 'O(n)' },
  'minimum-size-subarray-sum': { time: 'O(n²)', space: 'O(1)' },
  'fruit-into-baskets': { time: 'O(n²)', space: 'O(1)' },
  'longest-repeating-character-replacement': { time: 'O(n²)', space: 'O(1)' },
  'minimum-window-substring': { time: 'O(m² · n)', space: 'O(n)' },
  'sliding-window-maximum': { time: 'O(n · k)', space: 'O(1)' },

  // Pattern 4 · Prefix Sum & Difference Array
  'range-sum-query-immutable': { time: 'O(n) per query', space: 'O(1)' },
  'find-pivot-index': { time: 'O(n²)', space: 'O(1)' },
  'subarray-sum-equals-k': { time: 'O(n²)', space: 'O(1)' },
  'contiguous-array': { time: 'O(n²)', space: 'O(1)' },
  'corporate-flight-bookings': { time: 'O(n · b)', space: 'O(n)' },

  // Pattern 5 · Binary Search
  'binary-search': { time: 'O(n)', space: 'O(1)' },
  'search-insert-position': { time: 'O(n)', space: 'O(1)' },
  'find-first-and-last-position-of-element-in-sorted-array': { time: 'O(n)', space: 'O(1)' },
  'search-in-rotated-sorted-array': { time: 'O(n)', space: 'O(1)' },
  'find-minimum-in-rotated-sorted-array': { time: 'O(n)', space: 'O(1)' },
  'find-peak-element': { time: 'O(n)', space: 'O(1)' },
  'koko-eating-bananas': { time: 'O(n · m)', space: 'O(1)' },
  'capacity-to-ship-packages-within-d-days': { time: 'O(n · S)', space: 'O(1)' },

  // Pattern 6 · Sorting & Intervals
  'merge-intervals': { time: 'O(n²)', space: 'O(n)', estimated: true },
  'insert-interval': { time: 'O(n²)', space: 'O(n)', estimated: true },
  'non-overlapping-intervals': { time: 'O(2ⁿ · n log n)', space: 'O(n)', estimated: true },
  'meeting-rooms': { time: 'O(n²)', space: 'O(1)' },
  'meeting-rooms-ii': { time: 'O(n²)', space: 'O(1)' },
  'minimum-number-of-arrows-to-burst-balloons': { time: 'O(2ⁿ · n)', space: 'O(n)', estimated: true },

  // Pattern 7 · Stack & Monotonic Stack
  'valid-parentheses': { time: 'O(n²)', space: 'O(n)' },
  'min-stack': { time: 'O(n) per getMin; O(1) push/pop', space: 'O(n)' },
  'evaluate-reverse-polish-notation': { time: 'O(n²)', space: 'O(n)' },
  'daily-temperatures': { time: 'O(n²)', space: 'O(1)' },
  'next-greater-element-i': { time: 'O(n · m)', space: 'O(1)' },
  'largest-rectangle-in-histogram': { time: 'O(n²)', space: 'O(1)' },
  'online-stock-span': { time: 'O(n) per call', space: 'O(1)' },

  // Pattern 8 · Linked Lists
  'reverse-linked-list': { time: 'O(n)', space: 'O(n)' },
  'reverse-linked-list-ii': { time: 'O(n)', space: 'O(n)' },
  'merge-two-sorted-lists': { time: 'O(n + m)', space: 'O(n + m)' },
  'linked-list-cycle': { time: 'O(n)', space: 'O(n)' },
  'linked-list-cycle-ii': { time: 'O(n)', space: 'O(n)' },
  'remove-nth-node-from-end-of-list': { time: 'O(n)', space: 'O(n)' },
  'reorder-list': { time: 'O(n)', space: 'O(n)' },
  'add-two-numbers': { time: 'O(n + m)', space: 'O(n + m)' },

  // Pattern 9 · Recursion & Backtracking
  'subsets': { time: 'O(n · 2ⁿ)', space: 'O(n)' },
  'subsets-ii': { time: 'O(n · 2ⁿ)', space: 'O(n)' },
  'permutations': { time: 'O(n · n!)', space: 'O(n)' },
  'permutations-ii': { time: 'O(n · n!)', space: 'O(n)' },
  'combination-sum': { time: 'O(n^(t / m))', space: 'O(t / m)', estimated: true },
  'combination-sum-ii': { time: 'O(n · 2ⁿ)', space: 'O(n)' },
  'generate-parentheses': { time: 'O(n · 2^(2n))', space: 'O(n)' },
  'word-search': { time: 'O(m · n · 4^L)', space: 'O(L)' },
  'n-queens': { time: 'O(n!)', space: 'O(n)' },

  // Pattern 10 · Trees & BST
  'maximum-depth-of-binary-tree': { time: 'O(n)', space: 'O(h)' },
  'invert-binary-tree': { time: 'O(n)', space: 'O(h)' },
  'binary-tree-level-order-traversal': { time: 'O(n)', space: 'O(n)' },
  'diameter-of-binary-tree': { time: 'O(n²)', space: 'O(h)' },
  'balanced-binary-tree': { time: 'O(n²)', space: 'O(h)' },
  'path-sum': { time: 'O(n)', space: 'O(h)' },
  'binary-tree-right-side-view': { time: 'O(n)', space: 'O(n)' },
  'validate-binary-search-tree': { time: 'O(n²)', space: 'O(h)' },
  'kth-smallest-element-in-a-bst': { time: 'O(n log n)', space: 'O(n)' },
  'lowest-common-ancestor-of-a-bst': { time: 'O(n)', space: 'O(h)' },
  'lowest-common-ancestor-of-a-binary-tree': { time: 'O(n)', space: 'O(n)' },
  'construct-binary-tree-from-preorder-and-inorder-traversal': { time: 'O(n²)', space: 'O(h)' },
  'binary-tree-maximum-path-sum': { time: 'O(n²)', space: 'O(h)' },

  // Pattern 11 · Heap / Priority Queue
  'kth-largest-element-in-an-array': { time: 'O(n log n)', space: 'O(n)' },
  'k-closest-points-to-origin': { time: 'O(n log n)', space: 'O(n)' },
  'find-median-from-data-stream': { time: 'O(n log n) per median', space: 'O(n)' },
  'task-scheduler': { time: 'O(t · k)', space: 'O(k)', estimated: true },

  // Pattern 12 · Graphs
  'number-of-islands': { time: 'O((m · n)²)', space: 'O(m · n)', estimated: true },
  'max-area-of-island': { time: 'O((m · n)²)', space: 'O(m · n)', estimated: true },
  'clone-graph': { time: 'O(V²)', space: 'O(V)' },
  'rotting-oranges': { time: 'O((m · n)²)', space: 'O(m · n)', estimated: true },
  'course-schedule': { time: 'O(n! · (V + E))', space: 'O(V)', estimated: true },
  'course-schedule-ii': { time: 'O(n! · (V + E))', space: 'O(V)', estimated: true },
  'number-of-connected-components-in-an-undirected-graph': { time: 'O(V · (V + E))', space: 'O(V)' },
  'graph-valid-tree': { time: 'O(V · (V + E))', space: 'O(V)' },
  'pacific-atlantic-water-flow': { time: 'O((m · n)²)', space: 'O(m · n)' },
  'network-delay-time': { time: 'O(V · E)', space: 'O(V)' },

  // Pattern 13 · Greedy
  'jump-game': { time: 'O(2ⁿ)', space: 'O(n)' },
  'jump-game-ii': { time: 'O(2ⁿ)', space: 'O(n)' },
  'gas-station': { time: 'O(n²)', space: 'O(1)' },
  'partition-labels': { time: 'O(n²)', space: 'O(1)' },
  'candy': { time: 'O(nⁿ · n)', space: 'O(n)', estimated: true },

  // Pattern 14 · Dynamic Programming
  'climbing-stairs': { time: 'O(2ⁿ)', space: 'O(n)' },
  'min-cost-climbing-stairs': { time: 'O(2ⁿ)', space: 'O(n)' },
  'house-robber': { time: 'O(2ⁿ)', space: 'O(n)' },
  'house-robber-ii': { time: 'O(2ⁿ)', space: 'O(n)' },
  'coin-change': { time: 'O(c^(a / m))', space: 'O(a / m)', estimated: true },
  'combination-sum-iv': { time: 'O(c^(t / m))', space: 'O(t / m)', estimated: true },
  'longest-increasing-subsequence': { time: 'O(2ⁿ · n)', space: 'O(n)' },
  'partition-equal-subset-sum': { time: 'O(2ⁿ · n)', space: 'O(n)' },
  'unique-paths': { time: 'O(2^(m + n))', space: 'O(m + n)' },
  'minimum-path-sum': { time: 'O(2^(m + n))', space: 'O(m + n)' },
  'longest-common-subsequence': { time: 'O(2^(n + m))', space: 'O(n + m)' },
  'edit-distance': { time: 'O(3^(n + m))', space: 'O(n + m)' },
  'word-break': { time: 'O(2ⁿ · n)', space: 'O(n)' },
  'decode-ways': { time: 'O(2ⁿ)', space: 'O(n)' },

  // Pattern 15 · Trie & Bit Manipulation
  'implement-trie-prefix-tree': { time: 'O(n · L) per search', space: 'O(n · L)' },
  'design-add-and-search-words-data-structure': { time: 'O(n · L) per search', space: 'O(n · L)', estimated: true },
  'maximum-xor-of-two-numbers-in-an-array': { time: 'O(n²)', space: 'O(1)' },
  'single-number': { time: 'O(n²)', space: 'O(1)' },
  'number-of-1-bits': { time: 'O(log n)', space: 'O(1)' },
  'counting-bits': { time: 'O(n log n)', space: 'O(1)' },

  // Pattern 16 · Array Manipulation
  'rotate-array': { time: 'O(n)', space: 'O(n)' },
  'remove-element': { time: 'O(n)', space: 'O(n)' },
  'remove-duplicates-from-sorted-array-ii': { time: 'O(n²)', space: 'O(1)' },
  'missing-number': { time: 'O(n²)', space: 'O(1)' },
  'find-all-numbers-disappeared-in-an-array': { time: 'O(n²)', space: 'O(1)' },
  'find-the-duplicate-number': { time: 'O(n²)', space: 'O(1)' },
  'first-missing-positive': { time: 'O(n²)', space: 'O(1)' },
  'next-permutation': { time: 'O(n! · n)', space: 'O(n)' },
  'set-matrix-zeroes': { time: 'O(m · n · (m + n))', space: 'O(1)' },
  'spiral-matrix': { time: 'O(m · n)', space: 'O(m · n)' },
  'rotate-image': { time: 'O(n²)', space: 'O(n²)' },
  'maximum-product-subarray': { time: 'O(n²)', space: 'O(1)' },

  // Pattern 17 · String Manipulation
  'reverse-string': { time: 'O(n)', space: 'O(n)' },
  'reverse-words-in-a-string': { time: 'O(n)', space: 'O(n)' },
  'valid-palindrome-ii': { time: 'O(n²)', space: 'O(n)' },
  'longest-common-prefix': { time: 'O(n · L)', space: 'O(1)' },
  'find-the-index-of-the-first-occurrence-in-a-string': { time: 'O(n · m)', space: 'O(1)' },
  'implement-strstr-kmp': { time: 'O(n · m)', space: 'O(1)' },
  'string-to-integer-atoi': { time: 'O(n)', space: 'O(1)' },
  'isomorphic-strings': { time: 'O(n²)', space: 'O(1)' },
  'word-pattern': { time: 'O(n²)', space: 'O(1)' },
  'ransom-note': { time: 'O(n · m)', space: 'O(1)' },
  'longest-palindromic-substring': { time: 'O(n³)', space: 'O(1)' },
  'palindromic-substrings': { time: 'O(n³)', space: 'O(1)' },
  'count-and-say': { time: 'O(n · L)', space: 'O(L)' },
  'decode-string': { time: 'O(n²)', space: 'O(n)' },
  'integer-to-roman': { time: 'O(n)', space: 'O(1)' },
  'roman-to-integer': { time: 'O(n)', space: 'O(1)' },
  'multiply-strings': { time: 'O(n · m)', space: 'O(n + m)' },
};
