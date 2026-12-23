import type { Problem } from '@/lib/problems/types';
import type { TraceResult, TraceStep } from '@/lib/trace/types';
import { fail } from '@/lib/problems/parse';

export interface BfsState {
  nodeCount: number;
  edges: [number, number][];
  queue: number[];
  visited: number[];
  current: number | null;
  order: number[];
  phase: 'init' | 'explore' | 'done';
}

type Step = TraceStep<BfsState>;

const DEFAULT_INPUT = '[[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [4, 5]]';

export function parseEdges(input: string): { ok: true; edges: [number, number][]; nodeCount: number } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(input.trim());
  } catch {
    return { ok: false, error: 'Enter edges as JSON pairs, for example [[0, 1], [1, 2]].' };
  }
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: 'Add at least one edge.' };
  }
  if (raw.length > 40) return { ok: false, error: 'Keep the graph to 40 edges or fewer.' };
  const edges: [number, number][] = [];
  let maxNode = -1;
  for (const item of raw) {
    if (!Array.isArray(item) || item.length !== 2) {
      return { ok: false, error: 'Each edge must be a pair: [from, to].' };
    }
    const [a, b] = item;
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a > 11 || b > 11) {
      return { ok: false, error: 'Node numbers must be whole numbers from 0 to 11.' };
    }
    if (a === b) return { ok: false, error: 'An edge must connect two different nodes.' };
    edges.push([a, b]);
    maxNode = Math.max(maxNode, a, b);
  }
  return { ok: true, edges, nodeCount: maxNode + 1 };
}

export function bfsTrace(input: string): TraceResult<BfsState> {
  const parsed = parseEdges(input);
  if (!parsed.ok) return { steps: [], result: parsed.error };

  const { edges, nodeCount } = parsed;
  const adjacency: number[][] = Array.from({ length: nodeCount }, () => []);
  for (const [a, b] of edges) {
    adjacency[a].push(b);
    adjacency[b].push(a);
  }
  adjacency.forEach((list) => list.sort((x, y) => x - y));

  const queue: number[] = [0];
  const visited: number[] = [0];
  const order: number[] = [];
  let current: number | null = null;
  let phase: BfsState['phase'] = 'init';
  const steps: Step[] = [];

  const snapshot = (): BfsState => ({
    nodeCount,
    edges: edges.map((e) => [...e] as [number, number]),
    queue: [...queue],
    visited: [...visited],
    current,
    order: [...order],
    phase,
  });

  const push = (lineKey: string, operation: Step['operation'], explanation: string) => {
    steps.push({
      lineKey,
      operation,
      explanation,
      variables: {
        queue: queue.length ? queue.join(', ') : 'empty',
        visited: visited.join(', '),
        current: current ?? '-',
        order: order.length ? order.join(' → ') : '-',
      },
      state: snapshot(),
    });
  };

  push('init', 'init', 'Start BFS at node 0. Mark it as visited and put it in the queue.');

  while (queue.length > 0) {
    current = queue[0];
    phase = 'explore';
    push(
      'loop',
      'visit',
      `Queue is not empty. Take the front node ${current}. The queue has ${queue.length} node${queue.length === 1 ? '' : 's'}.`,
    );

    queue.shift();
    order.push(current);
    push(
      'dequeue',
      'pop',
      `Visit node ${current}. Remove it from the queue. Visit order: ${order.join(' → ')}.`,
    );

    for (const neighbour of adjacency[current]) {
      if (visited.includes(neighbour)) {
        push(
          'neighbour',
          'compare',
          `Neighbour ${neighbour} is already visited, so skip it.`,
        );
      } else {
        visited.push(neighbour);
        queue.push(neighbour);
        push(
          'enqueue',
          'push',
          `Neighbour ${neighbour} is new. Mark it visited and enqueue it. Queue: ${queue.join(', ')}.`,
        );
      }
    }
  }

  current = null;
  phase = 'done';
  push(
    'return',
    'complete',
    `The queue is empty. BFS explored ${order.length} of ${nodeCount} nodes. Visit order: ${order.join(' → ')}.`,
  );

  return { steps, result: `[${order.join(', ')}]` };
}

const jsReference = [
  { key: 'signature', text: 'function bfs(adjacency) {' },
  { key: 'init', text: '  const queue = [0];' },
  { text: '  const visited = new Set([0]);' },
  { text: '  const order = [];' },
  { text: '' },
  { key: 'loop', text: '  while (queue.length > 0) {' },
  { key: 'dequeue', text: '    const node = queue.shift();' },
  { text: '    order.push(node);' },
  { text: '' },
  { key: 'neighbour', text: '    for (const next of adjacency[node]) {' },
  { key: 'enqueue', text: '      if (!visited.has(next)) {' },
  { text: '        visited.add(next);' },
  { text: '        queue.push(next);' },
  { text: '      }' },
  { text: '    }' },
  { text: '  }' },
  { text: '' },
  { key: 'return', text: '  return order;' },
  { text: '}' },
];

const javaReference = [
  { key: 'signature', text: 'public List<Integer> bfs(List<List<Integer>> adjacency) {' },
  { key: 'init', text: '    Queue<Integer> queue = new LinkedList<>();' },
  { text: '    Set<Integer> visited = new HashSet<>();' },
  { text: '    List<Integer> order = new ArrayList<>();' },
  { text: '    queue.add(0);' },
  { text: '    visited.add(0);' },
  { text: '' },
  { key: 'loop', text: '    while (!queue.isEmpty()) {' },
  { key: 'dequeue', text: '        int node = queue.poll();' },
  { text: '        order.add(node);' },
  { text: '' },
  { key: 'neighbour', text: '        for (int next : adjacency.get(node)) {' },
  { key: 'enqueue', text: '            if (visited.add(next)) queue.add(next);' },
  { text: '        }' },
  { text: '    }' },
  { text: '' },
  { key: 'return', text: '    return order;' },
  { text: '}' },
];

export const graphBfs: Problem = {
  id: 'breadth-first-search',
  number: 7,
  slug: 'breadth-first-search',
  title: 'Breadth-First Search',
  difficulty: 'medium',
  topics: ['graphs', 'queues'],
  summary: 'A queue explores the graph level by level from node 0.',
  description:
    'Given an undirected graph as a list of edges, traverse it from node 0 with breadth-first search and return the visit order. A queue guarantees that nodes at distance 1 come before nodes at distance 2.',
  inputFormat: 'A JSON array of undirected edges, for example [[0, 1], [1, 2]].',
  outputFormat: 'The node visit order, for example [0, 1, 2].',
  constraints: ['Nodes are numbered 0 to 11 in the playground', '1 ≤ edges ≤ 40', 'The graph may be disconnected'],
  examples: [
    { input: '[[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [4, 5]]', output: '[0, 1, 2, 3, 4, 5]' },
    { input: '[[0, 1], [2, 3]]', output: '[0, 1]', explanation: 'Nodes 2 and 3 are unreachable from node 0.' },
  ],
  hints: [
    'A queue is first-in, first-out. Why does that give level order?',
    'Mark a node visited when you enqueue it, not when you dequeue it.',
    'Neighbours should keep the graph adjacency order to stay deterministic.',
  ],
  learning: {
    intuition:
      'BFS uses a queue: it visits all nodes one edge away, then all nodes two edges away, and so on. Marking nodes when you enqueue them prevents duplicates in the queue.',
    bruteForce:
      'For each distance d, rescan every node and keep those at distance d. It needs repeated work and O(V·E) time in the simplest form.',
    optimized:
      'Use a queue, a visited set and an order list. Enqueue node 0. While the queue is not empty, dequeue a node, record it, and enqueue unvisited neighbours. O(V + E) time, O(V) space.',
    walkthrough: [
      'Queue node 0 and mark it visited.',
      'Dequeue the front node and append it to the order.',
      'For each neighbour that is not visited: mark it visited and enqueue it.',
      'Repeat until the queue is empty.',
    ],
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V) for the queue and the visited set.',
    edgeCases: [
      'A disconnected graph: unreachable nodes stay unvisited.',
      'A single node with no edges.',
      'A cycle: the visited set stops infinite looping.',
      'Duplicate edges: the visited set ignores them.',
    ],
    commonMistakes: [
      'Marking visited at dequeue time, which can enqueue the same node several times.',
      'Using a stack, which turns BFS into DFS.',
      'Forgetting that the graph is undirected, so both directions must be added.',
    ],
  },
  estimatedMinutes: 18,
  source: '8-week pattern plan · Graphs',
  runtime: {
    functionName: 'bfs',
    defaultInput: DEFAULT_INPUT,
    parse: (input) => {
      const parsed = parseEdges(input);
      if (!parsed.ok) return fail(parsed.error);
      const adjacency: number[][] = Array.from({ length: parsed.nodeCount }, () => []);
      for (const [a, b] of parsed.edges) {
        adjacency[a].push(b);
        adjacency[b].push(a);
      }
      adjacency.forEach((list) => list.sort((x, y) => x - y));
      return { ok: true, args: [adjacency], preview: `adjacency · ${parsed.nodeCount} nodes` };
    },
    executionNote:
      'Tests pass an adjacency list. Write bfs(adjacency) and return the visit order starting from node 0.',
    samples: [
      { label: 'Six nodes', input: DEFAULT_INPUT },
      { label: 'Disconnected', input: '[[0, 1], [2, 3]]' },
      { label: 'Star', input: '[[0, 1], [0, 2], [0, 3]]' },
      { label: 'Line', input: '[[0, 1], [1, 2], [2, 3]]' },
    ],
    random: () => {
      const n = 5 + Math.floor(Math.random() * 4);
      const edges: [number, number][] = [];
      for (let i = 1; i < n; i += 1) edges.push([Math.floor(Math.random() * i), i]);
      return JSON.stringify(edges);
    },
    tests: [
      { name: 'Six nodes', args: [ [[1, 2], [0, 3], [0, 4], [1, 4], [2, 3, 5], [4]] ], expected: [0, 1, 2, 3, 4, 5] },
      { name: 'Disconnected', args: [ [[1], [0], [3], [2]] ], expected: [0, 1] },
      { name: 'Star', args: [ [[1, 2, 3], [0], [0], [0]] ], expected: [0, 1, 2, 3] },
      { name: 'Line', args: [ [[1], [0, 2], [1, 3], [2]] ], expected: [0, 1, 2, 3] },
      { name: 'Hidden: cycle', args: [ [[1, 3], [0, 2], [1, 3], [0, 2]] ], expected: [0, 1, 3, 2], hidden: true },
    ],
  },
  visualization: {
    kind: 'graph-bfs',
    title: 'Queue frontier',
    method: 'Generated from an instrumented BFS reference run on the same edge list.',
    trace: (input) => bfsTrace(input) as TraceResult<unknown>,
  },
  code: {
    javascript: [
      { text: '/**' },
      { text: ' * @param {number[][]} adjacency' },
      { text: ' * @returns {number[]}' },
      { text: ' */' },
      { text: 'function bfs(adjacency) {' },
      { text: '  // Write your solution here.' },
      { text: '  return [];' },
      { text: '}' },
    ],
    java: [
      { text: 'class Solution {' },
      { text: '    public List<Integer> bfs(List<List<Integer>> adjacency) {' },
      { text: '        // Write your solution here.' },
      { text: '        return new ArrayList<>();' },
      { text: '    }' },
      { text: '}' },
    ],
  },
  reference: { javascript: jsReference, java: javaReference },
};
