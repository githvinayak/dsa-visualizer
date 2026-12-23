import type { CodeLine, Problem, TestCase } from '@/lib/problems/types';
import { arrayRuntime, jsonRuntime, stringRuntime } from '@/lib/problems/runtime-helpers';

const code = (...lines: string[]): CodeLine[] => lines.map((text) => ({ text }));

function starterJs(name: string, params: string, returns: string, body = 'return undefined;') {
  return code('/**', ` * ${params}`, ` * @returns {${returns}}`, ' */', `function ${name}(${params.replace(/@param \{\w+\} /g, '').split(', ').join(', ')}) {`, `  // Write your solution here.`, `  ${body}`, '}');
}

function makeProblem(spec: Omit<Problem, 'id' | 'number' | 'slug' | 'source'> & { sourceKey: string }): Problem {
  return {
    ...spec,
    id: spec.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    number: 9,
    slug: spec.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    source: `8-week pattern plan · ${spec.sourceKey}`,
  };
}

const tests = (list: (TestCase & { hidden?: boolean })[]) => list;

export const containsDuplicate: Problem = makeProblem({
  title: 'Contains Duplicate',
  sourceKey: 'Arrays & Hashing',
  difficulty: 'easy',
  topics: ['arrays', 'hashing'],
  summary: 'A set tells you in O(1) whether a value appeared before.',
  description: 'Return true when any value appears at least twice in the array, and false when every element is distinct.',
  inputFormat: 'An array of integers.',
  outputFormat: 'true or false.',
  constraints: ['0 ≤ n ≤ 10⁵', '-10⁹ ≤ nums[i] ≤ 10⁹'],
  examples: [
    { input: '[1, 2, 3, 1]', output: 'true' },
    { input: '[1, 2, 3, 4]', output: 'false' },
  ],
  hints: ['What happens when you insert a value that is already in a set?', 'You can also sort first and compare neighbours.'],
  learning: {
    intuition: 'Track the values you have seen. If a value repeats, the answer is true.',
    bruteForce: 'Compare every pair. O(n²) time and O(1) space.',
    optimized: 'Insert into a Set and return true when the size does not grow. O(n) time, O(n) space.',
    walkthrough: ['Create an empty set.', 'For each value, check membership and then add it.', 'Return true on a repeat, otherwise false.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    edgeCases: ['Empty array', 'Two equal values at the ends'],
    commonMistakes: ['Comparing values with the wrong index range', 'Forgetting the empty array case'],
  },
  runtime: arrayRuntime({
    functionName: 'containsDuplicate',
    defaultInput: '[1, 2, 3, 1]',
    samples: [
      { label: 'Duplicate', input: '[1, 2, 3, 1]' },
      { label: 'Distinct', input: '[1, 2, 3, 4]' },
    ],
    random: () => `[${Array.from({ length: 5 }, () => Math.floor(Math.random() * 6)).join(', ')}]`,
    tests: tests([
      { name: 'Duplicate', args: [[1, 2, 3, 1]], expected: true },
      { name: 'Distinct', args: [[1, 2, 3, 4]], expected: false },
      { name: 'Empty', args: [[]], expected: false },
      { name: 'Hidden: negatives', args: [[-1, 0, 1, -1]], expected: true, hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {number[]} nums', ' * @returns {boolean}', ' */', 'function containsDuplicate(nums) {', '  // Write your solution here.', '  return false;', '}'),
    java: code('class Solution {', '    public boolean containsDuplicate(int[] nums) {', '        // Write your solution here.', '        return false;', '    }', '}'),
  },
  reference: {
    javascript: code('function containsDuplicate(nums) {', '  const seen = new Set();', '  for (const n of nums) {', '    if (seen.has(n)) return true;', '    seen.add(n);', '  }', '  return false;', '}'),
    java: code('public boolean containsDuplicate(int[] nums) {', '    Set<Integer> seen = new HashSet<>();', '    for (int n : nums) {', '        if (!seen.add(n)) return true;', '    }', '    return false;', '}'),
  },
  estimatedMinutes: 8,
});

export const validAnagram: Problem = makeProblem({
  title: 'Valid Anagram',
  sourceKey: 'Strings',
  difficulty: 'easy',
  topics: ['strings', 'hashing'],
  summary: 'Two strings are anagrams when their character counts match.',
  description: 'Given two strings, return true when the second string is an anagram of the first: it uses every character exactly the same number of times.',
  inputFormat: 'Two strings in quotes, separated by a comma.',
  outputFormat: 'true or false.',
  constraints: ['1 ≤ length ≤ 5 × 10⁴', 'Lowercase English letters'],
  examples: [
    { input: '"anagram", "nagaram"', output: 'true' },
    { input: '"rat", "car"', output: 'false' },
  ],
  hints: ['Different lengths can never be anagrams.', 'A frequency map or a sort makes the comparison trivial.'],
  learning: {
    intuition: 'Anagrams contain the same letters with the same counts. Compare counts, not order.',
    bruteForce: 'Sort both strings and compare them. O(n log n) time.',
    optimized: 'Count characters in one pass and compare the two frequency maps: O(n) time, O(1) extra space for a fixed alphabet.',
    walkthrough: ['Return false when lengths differ.', 'Count letters in both strings.', 'Compare the counts.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) with a 26-letter alphabet.',
    edgeCases: ['Different lengths', 'Repeated letters'],
    commonMistakes: ['Comparing sorted copies but forgetting the length check', 'Ignoring repeated characters'],
  },
  runtime: {
    functionName: 'isAnagram',
    defaultInput: '"anagram", "nagaram"',
    parse: (input) => {
      const match = input.match(/^\s*["']?([^"',]*)["']?\s*,\s*["']?([^"',]*)["']?\s*$/);
      if (!match) return { ok: false, error: 'Use two quoted strings, for example: "anagram", "nagaram".' };
      const [, s, t] = match;
      if (!s.trim() || !t.trim()) return { ok: false, error: 'Both strings must be non-empty.' };
      return { ok: true, args: [s.trim(), t.trim()], preview: `"${s.trim()}" vs "${t.trim()}"` };
    },
    samples: [
      { label: 'Anagram', input: '"anagram", "nagaram"' },
      { label: 'Not anagram', input: '"rat", "car"' },
    ],
    random: () => {
      const base = 'listen';
      const shuffled = base.split('').sort(() => Math.random() - 0.5).join('');
      return `"${base}", "${shuffled}"`;
    },
    tests: tests([
      { name: 'Anagram', args: ['anagram', 'nagaram'], expected: true },
      { name: 'Not anagram', args: ['rat', 'car'], expected: false },
      { name: 'Different length', args: ['ab', 'a'], expected: false },
      { name: 'Hidden: repeated letters', args: ['aacc', 'ccac'], expected: false, hidden: true },
    ]),
  },
  code: {
    javascript: code('/**', ' * @param {string} s', ' * @param {string} t', ' * @returns {boolean}', ' */', 'function isAnagram(s, t) {', '  // Write your solution here.', '  return false;', '}'),
    java: code('class Solution {', '    public boolean isAnagram(String s, String t) {', '        // Write your solution here.', '        return false;', '    }', '}'),
  },
  reference: {
    javascript: code('function isAnagram(s, t) {', '  if (s.length !== t.length) return false;', '  const count = new Map();', '  for (const c of s) count.set(c, (count.get(c) ?? 0) + 1);', '  for (const c of t) {', '    const left = count.get(c) ?? 0;', '    if (left === 0) return false;', '    count.set(c, left - 1);', '  }', '  return true;', '}'),
    java: code('public boolean isAnagram(String s, String t) {', '    if (s.length() != t.length()) return false;', '    int[] count = new int[26];', '    for (int i = 0; i < s.length(); i++) {', '        count[s.charAt(i) - \'a\']++;', '        count[t.charAt(i) - \'a\']--;', '    }', '    for (int n : count) if (n != 0) return false;', '    return true;', '}'),
  },
  estimatedMinutes: 10,
});

export const bestTimeToBuy = makeProblem({
  title: 'Best Time to Buy and Sell Stock',
  sourceKey: 'Arrays & Hashing',
  difficulty: 'easy',
  topics: ['arrays', 'greedy'],
  summary: 'Track the lowest price so far and the best profit after it.',
  description: 'Given daily prices, return the maximum profit from one buy and one later sell. Return 0 when no profit is possible.',
  inputFormat: 'An array of daily prices.',
  outputFormat: 'One integer: the maximum profit.',
  constraints: ['1 ≤ n ≤ 10⁵', '0 ≤ prices[i] ≤ 10⁴'],
  examples: [
    { input: '[7, 1, 5, 3, 6, 4]', output: '5', explanation: 'Buy at 1, sell at 6.' },
    { input: '[7, 6, 4, 3, 1]', output: '0' },
  ],
  hints: ['For each day, you only need the cheapest price before it.', 'One pass is enough.'],
  learning: {
    intuition: 'The best sale on day i uses the cheapest price seen before day i. Keep that minimum and the best profit.',
    bruteForce: 'Try every buy/sell pair. O(n²) time.',
    optimized: 'One pass: update the minimum price, then update the best profit with today - minimum. O(n) time, O(1) space.',
    walkthrough: ['Track minPrice and best.', 'For each price: best = max(best, price - minPrice), then minPrice = min(minPrice, price).', 'Return best.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    edgeCases: ['Prices always fall: answer 0', 'One day: answer 0'],
    commonMistakes: ['Selling before buying', 'Updating the minimum before computing the profit'],
  },
  runtime: arrayRuntime({
    functionName: 'maxProfit',
    defaultInput: '[7, 1, 5, 3, 6, 4]',
    samples: [
      { label: 'Profitable', input: '[7, 1, 5, 3, 6, 4]' },
      { label: 'Falling', input: '[7, 6, 4, 3, 1]' },
    ],
    minLength: 1,
    random: () => `[${Array.from({ length: 6 }, () => Math.floor(Math.random() * 12)).join(', ')}]`,
    tests: tests([
      { name: 'Profitable', args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { name: 'Falling', args: [[7, 6, 4, 3, 1]], expected: 0 },
      { name: 'One day', args: [[5]], expected: 0 },
      { name: 'Hidden: dip and rise', args: [[2, 4, 1, 7]], expected: 6, hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {number[]} prices', ' * @returns {number}', ' */', 'function maxProfit(prices) {', '  // Write your solution here.', '  return 0;', '}'),
    java: code('class Solution {', '    public int maxProfit(int[] prices) {', '        // Write your solution here.', '        return 0;', '    }', '}'),
  },
  reference: {
    javascript: code('function maxProfit(prices) {', '  let minPrice = Infinity;', '  let best = 0;', '  for (const price of prices) {', '    best = Math.max(best, price - minPrice);', '    minPrice = Math.min(minPrice, price);', '  }', '  return best;', '}'),
    java: code('public int maxProfit(int[] prices) {', '    int minPrice = Integer.MAX_VALUE;', '    int best = 0;', '    for (int price : prices) {', '        best = Math.max(best, price - minPrice);', '        minPrice = Math.min(minPrice, price);', '    }', '    return best;', '}'),
  },
  estimatedMinutes: 10,
});

export const productExceptSelf = makeProblem({
  title: 'Product of Array Except Self',
  sourceKey: 'Arrays & Hashing',
  difficulty: 'medium',
  topics: ['arrays', 'prefix-sum'],
  summary: 'Prefix and suffix products answer each index without division.',
  description: 'Return an array where each index holds the product of every other value. Do not use division, and finish in O(n) time.',
  inputFormat: 'An array of integers.',
  outputFormat: 'An array of the same length.',
  constraints: ['2 ≤ n ≤ 10⁵', 'The product fits in a 32-bit integer'],
  examples: [
    { input: '[1, 2, 3, 4]', output: '[24, 12, 8, 6]' },
    { input: '[-1, 1, 0, -3, 3]', output: '[0, 0, 9, 0, 0]' },
  ],
  hints: ['For index i, the answer is (product left of i) × (product right of i).', 'Build prefix products forward, then multiply suffix products backward.'],
  learning: {
    intuition: 'Each answer excludes one element. The product left of i and the product right of i meet exactly at i.',
    bruteForce: 'For each index, multiply every other value. O(n²) time.',
    optimized: 'Store prefix products in the output, then sweep from the right with a running suffix. O(n) time, O(1) extra space.',
    walkthrough: ['Set output[0] = 1, then fill prefix products.', 'Sweep from the right with suffix = 1.', 'Multiply output[i] by suffix, then update suffix.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) extra space (the output is not counted).',
    edgeCases: ['One zero', 'Two zeros', 'Negative values'],
    commonMistakes: ['Using division and breaking on zeros', 'Mixing up the sweep direction'],
  },
  runtime: arrayRuntime({
    functionName: 'productExceptSelf',
    defaultInput: '[1, 2, 3, 4]',
    samples: [
      { label: 'Classic', input: '[1, 2, 3, 4]' },
      { label: 'With zero', input: '[-1, 1, 0, -3, 3]' },
    ],
    minLength: 2,
    random: () => `[${Array.from({ length: 5 }, () => Math.floor(Math.random() * 7) - 3).join(', ')}]`,
    tests: tests([
      { name: 'Classic', args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { name: 'With zero', args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { name: 'Two values', args: [[2, 3]], expected: [3, 2] },
      { name: 'Hidden: two zeros', args: [[0, 0, 3]], expected: [0, 0, 0], hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {number[]} nums', ' * @returns {number[]}', ' */', 'function productExceptSelf(nums) {', '  // Write your solution here.', '  return [];', '}'),
    java: code('class Solution {', '    public int[] productExceptSelf(int[] nums) {', '        // Write your solution here.', '        return new int[0];', '    }', '}'),
  },
  reference: {
    javascript: code('function productExceptSelf(nums) {', '  const out = new Array(nums.length).fill(1);', '  let prefix = 1;', '  for (let i = 0; i < nums.length; i++) {', '    out[i] = prefix;', '    prefix *= nums[i];', '  }', '  let suffix = 1;', '  for (let i = nums.length - 1; i >= 0; i--) {', '    out[i] *= suffix;', '    suffix *= nums[i];', '  }', '  return out;', '}'),
    java: code('public int[] productExceptSelf(int[] nums) {', '    int[] out = new int[nums.length];', '    int prefix = 1;', '    for (int i = 0; i < nums.length; i++) {', '        out[i] = prefix;', '        prefix *= nums[i];', '    }', '    int suffix = 1;', '    for (int i = nums.length - 1; i >= 0; i--) {', '        out[i] *= suffix;', '        suffix *= nums[i];', '    }', '    return out;', '}',),
  },
  estimatedMinutes: 15,
});

export const containerWithMostWater: Problem = makeProblem({
  title: 'Container With Most Water',
  sourceKey: 'Two Pointers',
  difficulty: 'medium',
  topics: ['two-pointers', 'arrays', 'greedy'],
  summary: 'Move the shorter wall inward to find a better container.',
  description: 'Given wall heights, choose two walls that hold the most water. Area = distance between walls × the shorter height.',
  inputFormat: 'An array of non-negative heights.',
  outputFormat: 'One integer: the maximum area.',
  constraints: ['2 ≤ n ≤ 10⁵', '0 ≤ height[i] ≤ 10⁴'],
  examples: [
    { input: '[1, 8, 6, 2, 5, 4, 8, 3, 7]', output: '49', explanation: 'Walls at indices 1 and 8 with heights 8 and 7.' },
    { input: '[1, 1]', output: '1' },
  ],
  hints: ['The area is limited by the shorter wall.', 'Moving the taller wall inward can never increase the area.'],
  learning: {
    intuition: 'Start with the widest pair. The shorter wall limits the area, so move that pointer inward and keep the best area.',
    bruteForce: 'Check every pair. O(n²) time.',
    optimized: 'Two pointers from both ends, move the shorter wall. O(n) time, O(1) space.',
    walkthrough: ['Set left = 0, right = n - 1.', 'Compute area with the shorter height.', 'Move the shorter side inward.', 'Repeat while left < right.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    edgeCases: ['Two walls', 'Equal heights', 'Zero-height walls'],
    commonMistakes: ['Moving the taller wall', 'Using the taller height for the area'],
  },
  runtime: arrayRuntime({
    functionName: 'maxArea',
    defaultInput: '[1, 8, 6, 2, 5, 4, 8, 3, 7]',
    samples: [
      { label: 'Classic', input: '[1, 8, 6, 2, 5, 4, 8, 3, 7]' },
      { label: 'Two walls', input: '[1, 1]' },
    ],
    minLength: 2,
    random: () => `[${Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)).join(', ')}]`,
    tests: tests([
      { name: 'Classic', args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
      { name: 'Two walls', args: [[1, 1]], expected: 1 },
      { name: 'Increasing', args: [[1, 2, 3, 4]], expected: 4 },
      { name: 'Hidden: zeros', args: [[0, 0, 5, 0]], expected: 0, hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {number[]} height', ' * @returns {number}', ' */', 'function maxArea(height) {', '  // Write your solution here.', '  return 0;', '}'),
    java: code('class Solution {', '    public int maxArea(int[] height) {', '        // Write your solution here.', '        return 0;', '    }', '}'),
  },
  reference: {
    javascript: code('function maxArea(height) {', '  let left = 0, right = height.length - 1, best = 0;', '  while (left < right) {', '    const min = Math.min(height[left], height[right]);', '    best = Math.max(best, min * (right - left));', '    if (height[left] < height[right]) left++;', '    else right--;', '  }', '  return best;', '}'),
    java: code('public int maxArea(int[] height) {', '    int left = 0, right = height.length - 1, best = 0;', '    while (left < right) {', '        int min = Math.min(height[left], height[right]);', '        best = Math.max(best, min * (right - left));', '        if (height[left] < height[right]) left++;', '        else right--;', '    }', '    return best;', '}'),
  },
  estimatedMinutes: 15,
});

export const longestSubstring: Problem = makeProblem({
  title: 'Longest Substring Without Repeating Characters',
  sourceKey: 'Sliding Window',
  difficulty: 'medium',
  topics: ['sliding-window', 'strings', 'hashing'],
  summary: 'A sliding window with a last-seen map keeps every character unique.',
  description: 'Given a string, return the length of the longest substring that contains no repeated character.',
  inputFormat: 'A string in quotes.',
  outputFormat: 'One integer: the maximum length.',
  constraints: ['0 ≤ length ≤ 5 × 10⁴', 'ASCII characters'],
  examples: [
    { input: '"abcabcbb"', output: '3', explanation: '"abc" is the longest unique substring.' },
    { input: '"bbbbb"', output: '1' },
    { input: '"pwwkew"', output: '3' },
  ],
  hints: ['Keep a window that is always valid.', 'Store the last index of each character.', 'When you see a repeat inside the window, jump the left edge past it.'],
  learning: {
    intuition: 'Grow the window to the right. If the new character already exists in the window, move the left edge past its previous position.',
    bruteForce: 'Check every substring and verify uniqueness. O(n³) or O(n²) with a set.',
    optimized: 'Sliding window with a last-seen index map: O(n) time, O(min(n, alphabet)) space.',
    walkthrough: ['Keep left and a map of last indices.', 'For each right, set left = max(left, lastIndex + 1).', 'Record the current length and the new last index.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, alphabet))',
    edgeCases: ['Empty string', 'All identical characters', 'Spaces and symbols'],
    commonMistakes: ['Moving left backwards', 'Updating the map before computing the length'],
  },
  runtime: stringRuntime({
    functionName: 'lengthOfLongestSubstring',
    defaultInput: '"abcabcbb"',
    maxLength: 200,
    samples: [
      { label: 'Classic', input: '"abcabcbb"' },
      { label: 'All same', input: '"bbbbb"' },
      { label: 'Window moves', input: '"pwwkew"' },
      { label: 'Empty', input: '""' },
    ],
    random: () => {
      const letters = 'abcd';
      return `"${Array.from({ length: 7 }, () => letters[Math.floor(Math.random() * letters.length)]).join('')}"`;
    },
    tests: tests([
      { name: 'Classic', args: ['abcabcbb'], expected: 3 },
      { name: 'All same', args: ['bbbbb'], expected: 1 },
      { name: 'Window moves', args: ['pwwkew'], expected: 3 },
      { name: 'Empty', args: [''], expected: 0 },
      { name: 'Hidden: symbols', args: ['abba'], expected: 2, hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {string} s', ' * @returns {number}', ' */', 'function lengthOfLongestSubstring(s) {', '  // Write your solution here.', '  return 0;', '}'),
    java: code('class Solution {', '    public int lengthOfLongestSubstring(String s) {', '        // Write your solution here.', '        return 0;', '    }', '}'),
  },
  reference: {
    javascript: code('function lengthOfLongestSubstring(s) {', '  const last = new Map();', '  let left = 0, best = 0;', '  for (let right = 0; right < s.length; right++) {', '    const c = s[right];', '    if (last.has(c) && last.get(c) >= left) left = last.get(c) + 1;', '    last.set(c, right);', '    best = Math.max(best, right - left + 1);', '  }', '  return best;', '}'),
    java: code('public int lengthOfLongestSubstring(String s) {', '    Map<Character, Integer> last = new HashMap<>();', '    int left = 0, best = 0;', '    for (int right = 0; right < s.length(); right++) {', '        char c = s.charAt(right);', '        if (last.containsKey(c) && last.get(c) >= left) left = last.get(c) + 1;', '        last.put(c, right);', '        best = Math.max(best, right - left + 1);', '    }', '    return best;', '}'),
  },
  estimatedMinutes: 18,
});

export const mergeIntervals: Problem = makeProblem({
  title: 'Merge Intervals',
  sourceKey: 'Sorting & Intervals',
  difficulty: 'medium',
  topics: ['intervals', 'sorting', 'arrays'],
  summary: 'Sort by start, then extend the last interval on every overlap.',
  description: 'Given a list of intervals, merge every pair that overlaps and return the non-overlapping result in ascending order.',
  inputFormat: 'A JSON array of [start, end] pairs.',
  outputFormat: 'A JSON array of merged [start, end] pairs.',
  constraints: ['1 ≤ intervals ≤ 10⁴', 'start ≤ end'],
  examples: [
    { input: '[[1, 3], [2, 6], [8, 10], [15, 18]]', output: '[[1, 6], [8, 10], [15, 18]]' },
    { input: '[[1, 4], [4, 5]]', output: '[[1, 5]]' },
  ],
  hints: ['Sorting by start makes overlaps adjacent.', 'Two intervals overlap when the next start is at most the current end.'],
  learning: {
    intuition: 'Sort by start. Walk through the intervals and either extend the last merged interval or append a new one.',
    bruteForce: 'Repeatedly scan all pairs and merge until no change. O(n²) time.',
    optimized: 'Sort O(n log n), then one pass O(n) to build the result.',
    walkthrough: ['Sort intervals by start.', 'Start with the first interval.', 'If the next start ≤ current end, extend the end.', 'Otherwise push the next interval.'],
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    edgeCases: ['Touching intervals [1,4] and [4,5]', 'Nested intervals', 'A single interval'],
    commonMistakes: ['Comparing sorted ends instead of starts', 'Forgetting to merge touching intervals'],
  },
  runtime: jsonRuntime({
    functionName: 'merge',
    defaultInput: '[[1, 3], [2, 6], [8, 10], [15, 18]]',
    samples: [
      { label: 'Classic', input: '[[1, 3], [2, 6], [8, 10], [15, 18]]' },
      { label: 'Touching', input: '[[1, 4], [4, 5]]' },
    ],
    validate: (value) =>
      Array.isArray(value) &&
      value.length > 0 &&
      value.every((iv) => Array.isArray(iv) && iv.length === 2 && iv.every((n) => Number.isInteger(n)))
        ? null
        : 'Use a non-empty array of [start, end] integer pairs.',
    args: (value) => [value],
    random: () => {
      const intervals = Array.from({ length: 4 }, () => {
        const start = Math.floor(Math.random() * 12);
        return [start, start + 1 + Math.floor(Math.random() * 4)];
      });
      return JSON.stringify(intervals);
    },
    tests: tests([
      { name: 'Classic', args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { name: 'Touching', args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { name: 'Nested', args: [[[1, 10], [2, 3]]], expected: [[1, 10]] },
      { name: 'Unsorted', args: [[[5, 7], [1, 3]]], expected: [[1, 3], [5, 7]] },
      { name: 'Hidden: chain', args: [[[1, 2], [3, 4], [2, 3]]], expected: [[1, 4]], hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {number[][]} intervals', ' * @returns {number[][]}', ' */', 'function merge(intervals) {', '  // Write your solution here.', '  return [];', '}'),
    java: code('class Solution {', '    public int[][] merge(int[][] intervals) {', '        // Write your solution here.', '        return new int[0][0];', '    }', '}'),
  },
  reference: {
    javascript: code('function merge(intervals) {', '  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);', '  const out = [];', '  for (const [start, end] of sorted) {', '    const last = out[out.length - 1];', '    if (last && start <= last[1]) last[1] = Math.max(last[1], end);', '    else out.push([start, end]);', '  }', '  return out;', '}'),
    java: code('public int[][] merge(int[][] intervals) {', '    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));', '    List<int[]> out = new ArrayList<>();', '    for (int[] iv : intervals) {', '        int[] last = out.isEmpty() ? null : out.get(out.size() - 1);', '        if (last != null && iv[0] <= last[1]) last[1] = Math.max(last[1], iv[1]);', '        else out.add(new int[] { iv[0], iv[1] });', '    }', '    return out.toArray(new int[0][]);', '}'),
  },
  estimatedMinutes: 20,
});

export const dailyTemperatures: Problem = makeProblem({
  title: 'Daily Temperatures',
  sourceKey: 'Stack & Monotonic Stack',
  difficulty: 'medium',
  topics: ['stacks', 'arrays'],
  summary: 'A monotonic stack holds indices that still wait for a warmer day.',
  description: 'For each day, return how many days you must wait for a warmer temperature. Return 0 when no warmer day exists.',
  inputFormat: 'An array of daily temperatures.',
  outputFormat: 'An array of wait counts.',
  constraints: ['1 ≤ n ≤ 10⁵', '30 ≤ temperatures[i] ≤ 100'],
  examples: [
    { input: '[73, 74, 75, 71, 69, 72, 76, 73]', output: '[1, 1, 4, 2, 1, 1, 0, 0]' },
    { input: '[30, 40, 50, 60]', output: '[1, 1, 1, 0]' },
  ],
  hints: ['Keep the indices whose answer is not known yet.', 'A decreasing stack of temperatures resolves several days at once.'],
  learning: {
    intuition: 'Keep a stack of indices with unresolved answers. When a warmer day arrives, pop every colder index and record the distance.',
    bruteForce: 'For each day, scan forward for a warmer day. O(n²) time.',
    optimized: 'Monotonic decreasing stack: O(n) time, O(n) space. Every index is pushed and popped once.',
    walkthrough: ['For each index i, while the stack top is colder than today: pop it and store i - popped.', 'Push i.', 'Remaining indices keep 0.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    edgeCases: ['Falling temperatures', 'All equal temperatures', 'A single day'],
    commonMistakes: ['Storing temperatures instead of indices', 'Using <= instead of < when comparing', 'Forgetting to leave 0 for unresolved days'],
  },
  runtime: arrayRuntime({
    functionName: 'dailyTemperatures',
    defaultInput: '[73, 74, 75, 71, 69, 72, 76, 73]',
    samples: [
      { label: 'Classic', input: '[73, 74, 75, 71, 69, 72, 76, 73]' },
      { label: 'Rising', input: '[30, 40, 50, 60]' },
    ],
    minLength: 1,
    min: 1,
    max: 200,
    random: () => `[${Array.from({ length: 7 }, () => 30 + Math.floor(Math.random() * 20)).join(', ')}]`,
    tests: tests([
      { name: 'Classic', args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
      { name: 'Rising', args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
      { name: 'Falling', args: [[60, 50, 40]], expected: [0, 0, 0] },
      { name: 'Hidden: equal', args: [[50, 50, 50]], expected: [0, 0, 0], hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {number[]} temperatures', ' * @returns {number[]}', ' */', 'function dailyTemperatures(temperatures) {', '  // Write your solution here.', '  return [];', '}'),
    java: code('class Solution {', '    public int[] dailyTemperatures(int[] temperatures) {', '        // Write your solution here.', '        return new int[0];', '    }', '}'),
  },
  reference: {
    javascript: code('function dailyTemperatures(temperatures) {', '  const out = new Array(temperatures.length).fill(0);', '  const stack = [];', '  for (let i = 0; i < temperatures.length; i++) {', '    while (stack.length && temperatures[stack[stack.length - 1]] < temperatures[i]) {', '      const day = stack.pop();', '      out[day] = i - day;', '    }', '    stack.push(i);', '  }', '  return out;', '}'),
    java: code('public int[] dailyTemperatures(int[] temperatures) {', '    int[] out = new int[temperatures.length];', '    Deque<Integer> stack = new ArrayDeque<>();', '    for (int i = 0; i < temperatures.length; i++) {', '        while (!stack.isEmpty() && temperatures[stack.peek()] < temperatures[i]) {', '            int day = stack.pop();', '            out[day] = i - day;', '        }', '        stack.push(i);', '    }', '    return out;', '}'),
  },
  estimatedMinutes: 18,
});

export const validPalindrome: Problem = makeProblem({
  title: 'Valid Palindrome',
  sourceKey: 'Two Pointers',
  difficulty: 'easy',
  topics: ['strings', 'two-pointers'],
  summary: 'Skip non-letters and compare both ends inward.',
  description: 'Return true when a string reads the same forwards and backwards after removing non-alphanumeric characters and ignoring case.',
  inputFormat: 'A string in quotes.',
  outputFormat: 'true or false.',
  constraints: ['0 ≤ length ≤ 2 × 10⁵', 'The string may contain spaces and punctuation'],
  examples: [
    { input: '"A man, a plan, a canal: Panama"', output: 'true' },
    { input: '"race a car"', output: 'false' },
  ],
  hints: ['You do not need to build a cleaned copy.', 'Move the pointers past characters that are not letters or digits.'],
  learning: {
    intuition: 'Compare the first and last real character, then move inward. Non-alphanumeric characters never matter.',
    bruteForce: 'Clean the string, reverse it, compare. O(n) time but O(n) extra space.',
    optimized: 'Two pointers, skipping non-alphanumeric characters: O(n) time, O(1) space.',
    walkthrough: ['Set left = 0 and right = n - 1.', 'Skip characters that are not letters or digits.', 'Compare lowercased characters, then move both pointers.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    edgeCases: ['Empty string is a palindrome', 'Only punctuation', 'Mixed case'],
    commonMistakes: ['Forgetting to lowercase', 'Skipping only one side', 'Comparing after the pointers cross'],
  },
  runtime: stringRuntime({
    functionName: 'isPalindrome',
    defaultInput: '"A man, a plan, a canal: Panama"',
    maxLength: 300,
    samples: [
      { label: 'Palindrome', input: '"A man, a plan, a canal: Panama"' },
      { label: 'Not palindrome', input: '"race a car"' },
      { label: 'Punctuation only', input: '".,"' },
    ],
    random: () => {
      const words = ['level', 'radar', 'hello', 'noon'];
      return `"${words[Math.floor(Math.random() * words.length)]}"`;
    },
    tests: tests([
      { name: 'Classic', args: ['A man, a plan, a canal: Panama'], expected: true },
      { name: 'Not palindrome', args: ['race a car'], expected: false },
      { name: 'Empty', args: [''], expected: true },
      { name: 'Hidden: numbers', args: ['0P'], expected: false, hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {string} s', ' * @returns {boolean}', ' */', 'function isPalindrome(s) {', '  // Write your solution here.', '  return false;', '}'),
    java: code('class Solution {', '    public boolean isPalindrome(String s) {', '        // Write your solution here.', '        return false;', '    }', '}'),
  },
  reference: {
    javascript: code('function isPalindrome(s) {', '  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");', '  let left = 0, right = clean.length - 1;', '  while (left < right) {', '    if (clean[left] !== clean[right]) return false;', '    left++; right--;', '  }', '  return true;', '}'),
    java: code('public boolean isPalindrome(String s) {', '    int left = 0, right = s.length() - 1;', '    while (left < right) {', '        if (!Character.isLetterOrDigit(s.charAt(left))) { left++; continue; }', '        if (!Character.isLetterOrDigit(s.charAt(right))) { right--; continue; }', '        if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) return false;', '        left++; right--;', '    }', '    return true;', '}'),
  },
  estimatedMinutes: 10,
});

export const mergeTwoLists: Problem = makeProblem({
  title: 'Merge Two Sorted Lists',
  sourceKey: 'Linked Lists',
  difficulty: 'easy',
  topics: ['linked-lists', 'sorting'],
  summary: 'Splice the smaller head onto a dummy node until one list ends.',
  description: 'Given two sorted lists of values, merge them into one sorted list and return it. The playground uses arrays to represent the nodes.',
  inputFormat: 'Two sorted arrays in JSON, for example [1,2,4] and [1,3,4].',
  outputFormat: 'One sorted array.',
  constraints: ['0 ≤ length ≤ 50 per list', '-100 ≤ value ≤ 100'],
  examples: [
    { input: '[[1, 2, 4], [1, 3, 4]]', output: '[1, 1, 2, 3, 4, 4]' },
    { input: '[[], [0]]', output: '[0]' },
  ],
  hints: ['A dummy head removes the empty-result special case.', 'Advance only the list whose value you took.'],
  learning: {
    intuition: 'Both lists are sorted. Take the smaller head, attach it, and advance that list. When one list ends, attach the rest of the other.',
    bruteForce: 'Concatenate, then sort. O((n+m) log(n+m)) time and it ignores the existing order.',
    optimized: 'Two pointers with a dummy node: O(n + m) time, O(1) extra space.',
    walkthrough: ['Create a dummy node and a tail pointer.', 'Compare both heads, attach the smaller.', 'Advance that list.', 'Attach the remaining list at the end.'],
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(1)',
    edgeCases: ['Both empty', 'One empty list', 'Equal values'],
    commonMistakes: ['Forgetting the leftover tail', 'Losing the dummy head reference', 'Advancing the wrong list'],
  },
  runtime: jsonRuntime({
    functionName: 'mergeTwo',
    defaultInput: '[[1, 2, 4], [1, 3, 4]]',
    samples: [
      { label: 'Classic', input: '[[1, 2, 4], [1, 3, 4]]' },
      { label: 'One empty', input: '[[], [0]]' },
    ],
    validate: (value) =>
      Array.isArray(value) &&
      value.length === 2 &&
      value.every((list) => Array.isArray(list) && list.every((n) => Number.isInteger(n)))
        ? null
        : 'Use two arrays, for example [[1,2,4], [1,3,4]].',
    args: (value) => value as unknown[],
    random: () => {
      const a = Array.from({ length: 3 }, () => Math.floor(Math.random() * 10)).sort((x, y) => x - y);
      const b = Array.from({ length: 3 }, () => Math.floor(Math.random() * 10)).sort((x, y) => x - y);
      return JSON.stringify([a, b]);
    },
    tests: tests([
      { name: 'Classic', args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
      { name: 'One empty', args: [[], [0]], expected: [0] },
      { name: 'Both empty', args: [[], []], expected: [] },
      { name: 'Hidden: disjoint', args: [[1, 2], [10, 11]], expected: [1, 2, 10, 11], hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {number[]} a', ' * @param {number[]} b', ' * @returns {number[]}', ' */', 'function mergeTwo(a, b) {', '  // Write your solution here.', '  return [];', '}'),
    java: code('class Solution {', '    public ListNode mergeTwoLists(ListNode a, ListNode b) {', '        // Write your solution here.', '        return null;', '    }', '}'),
  },
  reference: {
    javascript: code('function mergeTwo(a, b) {', '  const out = [];', '  let i = 0, j = 0;', '  while (i < a.length && j < b.length) {', '    if (a[i] <= b[j]) out.push(a[i++]);', '    else out.push(b[j++]);', '  }', '  while (i < a.length) out.push(a[i++]);', '  while (j < b.length) out.push(b[j++]);', '  return out;', '}'),
    java: code('public ListNode mergeTwo(ListNode a, ListNode b) {', '    ListNode dummy = new ListNode(0), tail = dummy;', '    while (a != null && b != null) {', '        if (a.val <= b.val) { tail.next = a; a = a.next; }', '        else { tail.next = b; b = b.next; }', '        tail = tail.next;', '    }', '    tail.next = a != null ? a : b;', '    return dummy.next;', '}'),
  },
  estimatedMinutes: 15,
});

export const kthLargest: Problem = makeProblem({
  title: 'Kth Largest Element in an Array',
  sourceKey: 'Heap / Priority Queue',
  difficulty: 'medium',
  topics: ['heaps', 'arrays', 'sorting'],
  summary: 'A min-heap of size k holds the k largest values seen so far.',
  description: 'Return the k-th largest value in an unsorted array. Duplicates count as separate positions.',
  inputFormat: 'An array of integers, then k.',
  outputFormat: 'One integer.',
  constraints: ['1 ≤ k ≤ n ≤ 10⁵'],
  examples: [
    { input: '[3, 2, 1, 5, 6, 4], 2', output: '5' },
    { input: '[3, 2, 3, 1, 2, 4, 5, 5, 6], 4', output: '4' },
  ],
  hints: ['You do not need a full sort.', 'Keep only k values in a heap; the smallest of them is the answer.'],
  learning: {
    intuition: 'Keep the k largest values in a heap. Its smallest member is the k-th largest value.',
    bruteForce: 'Sort the array and take index n - k. O(n log n) time.',
    optimized: 'Min-heap of size k: push each value, pop when the heap is too large. O(n log k) time, O(k) space.',
    walkthrough: ['Push values into a min-heap.', 'When the size exceeds k, pop the smallest.', 'Return the heap top.'],
    timeComplexity: 'O(n log k) with a heap, O(n) average with quickselect.',
    spaceComplexity: 'O(k)',
    edgeCases: ['k = 1', 'k = n', 'Many duplicates'],
    commonMistakes: ['Sorting ascending and using index k', 'Using a max-heap and popping k - 1 times without care'],
  },
  runtime: {
    functionName: 'findKthLargest',
    defaultInput: '[3, 2, 1, 5, 6, 4], 2',
    parse: (input) => {
      const idx = input.lastIndexOf(',');
      if (idx < 0) return { ok: false, error: 'Use an array and k, for example: [3, 2, 1, 5, 6, 4], 2' };
      const arrPart = input.slice(0, idx).trim();
      const kPart = input.slice(idx + 1).trim();
      try {
        const arr = JSON.parse(arrPart);
        const k = Number(kPart);
        if (!Array.isArray(arr) || !arr.every((n) => Number.isInteger(n))) throw new Error();
        if (!Number.isInteger(k) || k < 1 || k > arr.length) {
          return { ok: false, error: `k must be between 1 and ${arr.length}.` };
        }
        return { ok: true, args: [arr, k], preview: `${arr.length} values, k = ${k}` };
      } catch {
        return { ok: false, error: 'Use an array and k, for example: [3, 2, 1, 5, 6, 4], 2' };
      }
    },
    samples: [
      { label: 'Second largest', input: '[3, 2, 1, 5, 6, 4], 2' },
      { label: 'Duplicates', input: '[3, 2, 3, 1, 2, 4, 5, 5, 6], 4' },
    ],
    random: () => {
      const arr = Array.from({ length: 6 }, () => 1 + Math.floor(Math.random() * 9));
      return `[${arr.join(', ')}], ${1 + Math.floor(Math.random() * arr.length)}`;
    },
    tests: tests([
      { name: 'Second largest', args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
      { name: 'Duplicates', args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
      { name: 'Single value', args: [[1], 1], expected: 1 },
      { name: 'Hidden: k = n', args: [[4, 1, 9], 3], expected: 1, hidden: true },
    ]),
  },
  code: {
    javascript: code('/**', ' * @param {number[]} nums', ' * @param {number} k', ' * @returns {number}', ' */', 'function findKthLargest(nums, k) {', '  // Write your solution here.', '  return 0;', '}'),
    java: code('class Solution {', '    public int findKthLargest(int[] nums, int k) {', '        // Write your solution here.', '        return 0;', '    }', '}'),
  },
  reference: {
    javascript: code('function findKthLargest(nums, k) {', '  const heap = [];', '  const push = (v) => {', '    heap.push(v);', '    let i = heap.length - 1;', '    while (i > 0) {', '      const p = (i - 1) >> 1;', '      if (heap[p] <= heap[i]) break;', '      [heap[p], heap[i]] = [heap[i], heap[p]];', '      i = p;', '    }', '  };', '  const pop = () => {', '    const top = heap[0];', '    const last = heap.pop();', '    if (heap.length && last !== undefined) {', '      heap[0] = last;', '      let i = 0;', '      while (true) {', '        const l = i * 2 + 1, r = l + 1;', '        let m = i;', '        if (l < heap.length && heap[l] < heap[m]) m = l;', '        if (r < heap.length && heap[r] < heap[m]) m = r;', '        if (m === i) break;', '        [heap[m], heap[i]] = [heap[i], heap[m]];', '        i = m;', '      }', '    }', '    return top;', '  };', '  for (const n of nums) {', '    push(n);', '    if (heap.length > k) pop();', '  }', '  return heap[0];', '}'),
    java: code('public int findKthLargest(int[] nums, int k) {', '    PriorityQueue<Integer> heap = new PriorityQueue<>();', '    for (int n : nums) {', '        heap.offer(n);', '        if (heap.size() > k) heap.poll();', '    }', '    return heap.peek();', '}'),
  },
  estimatedMinutes: 18,
});

export const numberOfIslands: Problem = makeProblem({
  title: 'Number of Islands',
  sourceKey: 'Graphs',
  difficulty: 'medium',
  topics: ['graphs', 'recursion'],
  summary: 'Flood fill each unvisited land cell and count the components.',
  description: 'Given a grid of "1" (land) and "0" (water), return the number of islands. Land connects horizontally and vertically, not diagonally.',
  inputFormat: 'A JSON grid of "1" and "0" strings.',
  outputFormat: 'One integer: the island count.',
  constraints: ['1 ≤ rows, cols ≤ 300'],
  examples: [
    { input: '[["1","1","0"],["1","0","0"],["0","0","1"]]', output: '2' },
    { input: '[["1","1"],["1","1"]]', output: '1' },
  ],
  hints: ['Each unvisited land cell starts a new island.', 'Flood fill to mark the whole island before you look for the next one.'],
  learning: {
    intuition: 'Scan the grid. Every land cell you have not visited belongs to a new island. Flood fill its component so you never count it twice.',
    bruteForce: 'Repeatedly scan the grid and flood fill, without tracking visited cells. This can recount cells and is hard to bound.',
    optimized: 'One scan with DFS or BFS. Mark cells as visited when you enter them: O(rows × cols) time and space.',
    walkthrough: ['Loop over every cell.', 'On an unvisited 1, increase the count.', 'Flood fill the whole island with DFS.', 'Return the count.'],
    timeComplexity: 'O(rows × cols)',
    spaceComplexity: 'O(rows × cols) in the worst case for the recursion stack.',
    edgeCases: ['All water', 'One large island', 'Diagonal-only contact (not connected)'],
    commonMistakes: ['Counting diagonal neighbours', 'Marking visited after the recursive calls', 'Walking outside the grid bounds'],
  },
  runtime: jsonRuntime({
    functionName: 'numIslands',
    defaultInput: '[["1","1","0"],["1","0","0"],["0","0","1"]]',
    samples: [
      { label: 'Two islands', input: '[["1","1","0"],["1","0","0"],["0","0","1"]]' },
      { label: 'One block', input: '[["1","1"],["1","1"]]' },
      { label: 'All water', input: '[["0","0"],["0","0"]]' },
    ],
    validate: (value) =>
      Array.isArray(value) &&
      value.length > 0 &&
      value.every(
        (row) =>
          Array.isArray(row) &&
          row.length > 0 &&
          row.every((cell) => cell === '0' || cell === '1'),
      )
        ? null
        : 'Use a grid of "0" and "1" strings, for example [["1","0"],["0","1"]].',
    args: (value) => [value],
    random: () => {
      const rows = 3;
      const cols = 4;
      return JSON.stringify(
        Array.from({ length: rows }, () =>
          Array.from({ length: cols }, () => (Math.random() > 0.55 ? '1' : '0')),
        ),
      );
    },
    tests: tests([
      { name: 'Two islands', args: [[['1', '1', '0'], ['1', '0', '0'], ['0', '0', '1']]], expected: 2 },
      { name: 'One block', args: [[['1', '1'], ['1', '1']]], expected: 1 },
      { name: 'All water', args: [[['0', '0'], ['0', '0']]], expected: 0 },
      { name: 'Diagonal', args: [[['1', '0'], ['0', '1']]], expected: 2 },
      { name: 'Hidden: snake', args: [[['1', '0', '1'], ['1', '0', '1'], ['1', '1', '1']]], expected: 1, hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {string[][]} grid', ' * @returns {number}', ' */', 'function numIslands(grid) {', '  // Write your solution here.', '  return 0;', '}'),
    java: code('class Solution {', '    public int numIslands(char[][] grid) {', '        // Write your solution here.', '        return 0;', '    }', '}'),
  },
  reference: {
    javascript: code('function numIslands(grid) {', '  const rows = grid.length, cols = grid[0].length;', '  let count = 0;', '  const sink = (r, c) => {', '    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== "1") return;', '    grid[r][c] = "0";', '    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);', '  };', '  for (let r = 0; r < rows; r++) {', '    for (let c = 0; c < cols; c++) {', '      if (grid[r][c] === "1") { count++; sink(r, c); }', '    }', '  }', '  return count;', '}'),
    java: code('public int numIslands(char[][] grid) {', '    int count = 0;', '    for (int r = 0; r < grid.length; r++) {', '        for (int c = 0; c < grid[0].length; c++) {', '            if (grid[r][c] == \'1\') { count++; sink(grid, r, c); }', '        }', '    }', '    return count;', '}', 'private void sink(char[][] grid, int r, int c) {', '    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] != \'1\') return;', '    grid[r][c] = \'0\';', '    sink(grid, r + 1, c); sink(grid, r - 1, c); sink(grid, r, c + 1); sink(grid, r, c - 1);', '}'),
  },
  estimatedMinutes: 20,
});

export const coinChange: Problem = makeProblem({
  title: 'Coin Change',
  sourceKey: 'Dynamic Programming',
  difficulty: 'medium',
  topics: ['dynamic-programming'],
  summary: 'A 1D table of amounts builds the fewest coins from smaller amounts.',
  description: 'Given coin values and an amount, return the fewest coins that make the amount. Return -1 when it is impossible.',
  inputFormat: 'An array of coin values, then the amount.',
  outputFormat: 'One integer.',
  constraints: ['1 ≤ coins ≤ 12', '0 ≤ amount ≤ 5000'],
  examples: [
    { input: '[1, 2, 5], 11', output: '3', explanation: '5 + 5 + 1.' },
    { input: '[2], 3', output: '-1' },
  ],
  hints: ['Each amount depends on smaller amounts.', 'For each amount, try every coin and keep the smallest count.'],
  learning: {
    intuition: 'To make an amount, add one coin to a smaller amount you already solved. Take the minimum over all coins.',
    bruteForce: 'Try every combination of coins. Exponential time.',
    optimized: 'Bottom-up DP: dp[0] = 0, dp[a] = 1 + min(dp[a - coin]). O(amount × coins) time, O(amount) space.',
    walkthrough: ['Fill the table with a large sentinel value.', 'Set dp[0] = 0.', 'For each amount and coin, take the minimum.', 'Return dp[amount], or -1.'],
    timeComplexity: 'O(amount × coins)',
    spaceComplexity: 'O(amount)',
    edgeCases: ['Amount 0 → 0', 'No combination possible → -1', 'A single coin'],
    commonMistakes: ['Using coin values as indices without checking bounds', 'Forgetting the impossible case', 'Using a max sentinel that overflows when incremented'],
  },
  runtime: {
    functionName: 'coinChange',
    defaultInput: '[1, 2, 5], 11',
    parse: (input) => {
      const idx = input.lastIndexOf(',');
      if (idx < 0) return { ok: false, error: 'Use coins and an amount, for example: [1, 2, 5], 11' };
      try {
        const coins = JSON.parse(input.slice(0, idx).trim());
        const amount = Number(input.slice(idx + 1).trim());
        if (!Array.isArray(coins) || !coins.length || !coins.every((n) => Number.isInteger(n) && n > 0)) {
          throw new Error();
        }
        if (!Number.isInteger(amount) || amount < 0 || amount > 5000) {
          return { ok: false, error: 'The amount must be a whole number from 0 to 5000.' };
        }
        return { ok: true, args: [coins, amount], preview: `${coins.length} coins, amount ${amount}` };
      } catch {
        return { ok: false, error: 'Use coins and an amount, for example: [1, 2, 5], 11' };
      }
    },
    samples: [
      { label: 'Three coins', input: '[1, 2, 5], 11' },
      { label: 'Impossible', input: '[2], 3' },
      { label: 'Zero amount', input: '[1], 0' },
    ],
    random: () => {
      const coins = [1, 2, 5, 10].filter(() => Math.random() > 0.4);
      return `[${coins.join(', ')}], ${Math.floor(Math.random() * 30)}`;
    },
    tests: tests([
      { name: 'Three coins', args: [[1, 2, 5], 11], expected: 3 },
      { name: 'Impossible', args: [[2], 3], expected: -1 },
      { name: 'Zero amount', args: [[1], 0], expected: 0 },
      { name: 'Hidden: large coin', args: [[2, 5, 10, 1], 27], expected: 4, hidden: true },
    ]),
  },
  code: {
    javascript: code('/**', ' * @param {number[]} coins', ' * @param {number} amount', ' * @returns {number}', ' */', 'function coinChange(coins, amount) {', '  // Write your solution here.', '  return -1;', '}'),
    java: code('class Solution {', '    public int coinChange(int[] coins, int amount) {', '        // Write your solution here.', '        return -1;', '    }', '}'),
  },
  reference: {
    javascript: code('function coinChange(coins, amount) {', '  const dp = new Array(amount + 1).fill(Infinity);', '  dp[0] = 0;', '  for (let a = 1; a <= amount; a++) {', '    for (const coin of coins) {', '      if (coin <= a) dp[a] = Math.min(dp[a], dp[a - coin] + 1);', '    }', '  }', '  return dp[amount] === Infinity ? -1 : dp[amount];', '}'),
    java: code('public int coinChange(int[] coins, int amount) {', '    int[] dp = new int[amount + 1];', '    Arrays.fill(dp, amount + 1);', '    dp[0] = 0;', '    for (int a = 1; a <= amount; a++) {', '        for (int coin : coins) {', '            if (coin <= a) dp[a] = Math.min(dp[a], dp[a - coin] + 1);', '        }', '    }', '    return dp[amount] > amount ? -1 : dp[amount];', '}'),
  },
  estimatedMinutes: 18,
});

export const singleNumber: Problem = makeProblem({
  title: 'Single Number',
  sourceKey: 'Trie & Bit Manipulation',
  difficulty: 'easy',
  topics: ['bit-manipulation', 'arrays'],
  summary: 'XOR cancels every repeated value and leaves the unique one.',
  description: 'Every value appears twice except one. Return the unique value using linear time and constant space.',
  inputFormat: 'An array of integers.',
  outputFormat: 'One integer.',
  constraints: ['1 ≤ n < 3 × 10⁴', 'One value appears once, every other appears twice'],
  examples: [
    { input: '[2, 2, 1]', output: '1' },
    { input: '[4, 1, 2, 1, 2]', output: '4' },
  ],
  hints: ['What is x XOR x?', 'What is x XOR 0?'],
  learning: {
    intuition: 'XOR of two equal values is 0, and XOR with 0 keeps the value. XOR every number and the pairs disappear.',
    bruteForce: 'Count each value with a map. O(n) time and O(n) space.',
    optimized: 'XOR all values in one pass: O(n) time, O(1) space.',
    walkthrough: ['Start with result = 0.', 'XOR every value into result.', 'Return result.'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    edgeCases: ['Single element', 'Negative values (use bitwise-safe checks)'],
    commonMistakes: ['Using + instead of XOR', 'Using a set but forgetting the memory requirement'],
  },
  runtime: arrayRuntime({
    functionName: 'singleNumber',
    defaultInput: '[2, 2, 1]',
    samples: [
      { label: 'Classic', input: '[2, 2, 1]' },
      { label: 'Longer', input: '[4, 1, 2, 1, 2]' },
    ],
    minLength: 1,
    random: () => {
      const unique = Math.floor(Math.random() * 9) + 1;
      const repeated = 1 + Math.floor(Math.random() * 9);
      const arr = [repeated, unique, repeated];
      return `[${arr.sort(() => Math.random() - 0.5).join(', ')}]`;
    },
    tests: tests([
      { name: 'Classic', args: [[2, 2, 1]], expected: 1 },
      { name: 'Longer', args: [[4, 1, 2, 1, 2]], expected: 4 },
      { name: 'Single element', args: [[7]], expected: 7 },
      { name: 'Hidden: negative', args: [[-1, -1, -5]], expected: -5, hidden: true },
    ]),
  }),
  code: {
    javascript: code('/**', ' * @param {number[]} nums', ' * @returns {number}', ' */', 'function singleNumber(nums) {', '  // Write your solution here.', '  return 0;', '}'),
    java: code('class Solution {', '    public int singleNumber(int[] nums) {', '        // Write your solution here.', '        return 0;', '    }', '}'),
  },
  reference: {
    javascript: code('function singleNumber(nums) {', '  let result = 0;', '  for (const n of nums) result ^= n;', '  return result;', '}'),
    java: code('public int singleNumber(int[] nums) {', '    int result = 0;', '    for (int n : nums) result ^= n;', '    return result;', '}'),
  },
  estimatedMinutes: 8,
});

export const practiceSet: Problem[] = [
  containsDuplicate,
  validAnagram,
  bestTimeToBuy,
  productExceptSelf,
  containerWithMostWater,
  longestSubstring,
  mergeIntervals,
  dailyTemperatures,
  validPalindrome,
  mergeTwoLists,
  kthLargest,
  numberOfIslands,
  coinChange,
  singleNumber,
].map((p, index) => ({ ...p, number: 9 + index, slug: p.slug || p.id, id: p.id }));

export type { TestCase };
