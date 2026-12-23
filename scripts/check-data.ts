/**
 * Data and trace checks. Run with: bun scripts/check-data.ts
 *
 * 1. Every problem's JavaScript reference passes its own tests (except the
 *    linked-list problem, whose reference is pointer-based while the harness
 *    uses arrays; this script supplies an array adapter).
 * 2. Every visualization trace: has steps, every step has a valid line key in
 *    both languages, a non-empty explanation, and is deterministic.
 * 3. The trace's final answer matches the reference implementation's answer.
 */
import { curriculum, missingCurriculumSlugs, problems } from '../src/lib/problems/registry';
import { CURRICULUM, CURRICULUM_WEEKS, REVISION_STEPS, MASTERY_SKILLS } from '../src/lib/curriculum';
import { BRUTE_COMPLEXITY_BY_SLUG } from '../src/data/practice/brute-complexity';
import { buildReference } from '../src/lib/trace/reference';
import { evaluateJavaScript, runJavaScriptTests } from '../src/lib/execution/js-sandbox';
import type { TestCase } from '../src/lib/problems/types';

let failures = 0;
let checks = 0;

function check(condition: boolean, label: string) {
  checks += 1;
  if (!condition) {
    failures += 1;
    console.error(`FAIL · ${label}`);
  }
}

const arrayAdapter = `
function reverseList(values) {
  return [...values].reverse();
}
`;

for (const problem of problems) {
  if (problem.imported) continue;
  const reference = buildReference(problem.reference.javascript).source;
  const code = problem.id === 'reverse-linked-list' ? arrayAdapter : reference;
  const tests = problem.runtime.tests;

  if (tests.length > 0) {
    const run = runJavaScriptTests(code, problem.runtime.functionName, tests);
    const failed = run.results.filter((result) => result.status !== 'passed');
    check(
      failed.length === 0,
      `${problem.id}: reference failed ${failed.length} test(s) → ${failed
        .map((f) => `${f.name}: ${f.status}${f.error ? ` (${f.error})` : ''}`)
        .join('; ')}`,
    );
    check(!run.codeError, `${problem.id}: sandbox error ${run.codeError}`);
  }

  if (tests.length === 0) {
    // Practice problems: the custom runner needs a valid default argument list
    // and a starter file that defines the function it calls.
    const args = problem.runtime.practiceArgs;
    check(typeof args === 'string', `${problem.id}: missing practiceArgs`);
    let parsedArgs: unknown = null;
    try {
      parsedArgs = JSON.parse(args ?? '');
    } catch {
      parsedArgs = null;
    }
    check(Array.isArray(parsedArgs), `${problem.id}: practiceArgs is not a JSON array`);
    const starter = problem.code.javascript.map((l) => l.text).join('\n');
    check(
      starter.includes(`function ${problem.runtime.functionName}(`),
      `${problem.id}: JavaScript starter does not define ${problem.runtime.functionName}`,
    );
  }

  if (problem.visualization) {
    const jsMap = buildReference(problem.reference.javascript).lineMap;
    const javaMap = buildReference(problem.reference.java).lineMap;
    const inputs = [problem.runtime.defaultInput, ...problem.runtime.samples.map((sample) => sample.input)];

    for (const input of inputs) {
      const trace = problem.visualization.trace(input);
      check(trace.steps.length > 0, `${problem.id}: no steps for input "${input}"`);
      const again = problem.visualization.trace(input);
      check(JSON.stringify(trace) === JSON.stringify(again), `${problem.id}: trace is not deterministic for "${input}"`);

      for (const step of trace.steps) {
        check(Boolean(jsMap[step.lineKey]), `${problem.id}: line key "${step.lineKey}" missing in JavaScript reference`);
        check(Boolean(javaMap[step.lineKey]), `${problem.id}: line key "${step.lineKey}" missing in Java reference`);
        check(step.explanation.trim().length > 0, `${problem.id}: empty explanation at key "${step.lineKey}"`);
      }

      // Compare the trace answer with the reference implementation.
      const parsed = problem.runtime.parse(input);
      if (parsed.ok) {
        const evaluated = evaluateJavaScript(code, problem.runtime.functionName, parsed.args);
        check(evaluated.ok, `${problem.id}: reference threw on "${input}" → ${evaluated.error}`);
        if (evaluated.ok) {
          const expected = normalizeTraceResult(trace.result);
          check(
            JSON.stringify(evaluated.value) === JSON.stringify(expected),
            `${problem.id}: trace result ${trace.result} ≠ reference ${JSON.stringify(evaluated.value)} for "${input}"`,
          );
        }
      }
    }
  }
}

function normalizeTraceResult(result: string): unknown {
  const trimmed = result.trim();
  if (trimmed.endsWith('units')) {
    const withoutUnits = trimmed.replace(/\s*units?$/, '');
    const numeric = Number(withoutUnits);
    if (!Number.isNaN(numeric)) return numeric;
  }
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed;
  }
}

const seenIds = new Set<string>();
for (const problem of problems) {
  check(!seenIds.has(problem.id), `duplicate problem id "${problem.id}"`);
  seenIds.add(problem.id);
}

// --- Curriculum integrity (the PDF is the source of truth) ---
const PDF_TITLES = [
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Prefix Sum & Difference Array',
  'Binary Search',
  'Sorting & Intervals',
  'Stack & Monotonic Stack',
  'Linked Lists',
  'Recursion & Backtracking',
  'Trees & BST',
  'Heap / Priority Queue',
  'Graphs',
  'Greedy',
  'Dynamic Programming',
  'Trie & Bit Manipulation',
  'Array Manipulation',
  'String Manipulation',
];
const PDF_SIZES = [10, 8, 8, 5, 8, 6, 7, 8, 9, 13, 5, 10, 6, 14, 6, 14, 20];

check(CURRICULUM.length === 17, `curriculum has ${CURRICULUM.length} patterns, expected 17`);
check(
  JSON.stringify(CURRICULUM.map((p) => p.title)) === JSON.stringify(PDF_TITLES),
  'pattern titles or order do not match the PDF',
);
check(
  JSON.stringify(CURRICULUM.map((p) => p.slugs.length)) === JSON.stringify(PDF_SIZES),
  'pattern sizes do not match the PDF',
);
check(CURRICULUM.every((pattern, i) => pattern.number === i + 1), 'pattern numbers are not 1..17 in order');
check(missingCurriculumSlugs.length === 0, `curriculum references missing problems: ${missingCurriculumSlugs.join(', ')}`);

const placements = CURRICULUM.flatMap((pattern) => pattern.slugs.map((slug, i) => ({ slug, pattern: pattern.title, position: i + 1 })));
const placementSlugs = new Set(placements.map((item) => item.slug));
check(placements.length === 157, `curriculum has ${placements.length} placements, expected 157`);
check(placementSlugs.size === 150, `curriculum has ${placementSlugs.size} unique questions, expected 150`);
check(problems.length === 150, `registry has ${problems.length} questions, expected 150`);
check(
  problems.every((problem) => placementSlugs.has(problem.slug)),
  `registry has questions that are not in the PDF: ${problems.filter((p) => !placementSlugs.has(p.slug)).map((p) => p.slug).join(', ')}`,
);
check(
  curriculum.every((pattern) => pattern.problems.length === pattern.slugs.length),
  'a pattern is missing one or more problem records',
);
check(
  curriculum.every((pattern, i) => pattern.problems.every((problem, j) => problem.slug === CURRICULUM[i].slugs[j])),
  'problem order inside a pattern does not match the PDF',
);
check(
  problems.every((problem) => Boolean(problem.patternId && problem.patternTitle && problem.patternNumber && problem.patternPosition)),
  'a problem has no PDF placement fields',
);

// Repeated questions must stay in every pattern where the PDF lists them.
const expectedRepeats: Record<string, string[]> = {
  'valid-anagram': ['Arrays & Hashing', 'String Manipulation'],
  'group-anagrams': ['Arrays & Hashing', 'String Manipulation'],
  'top-k-frequent-elements': ['Arrays & Hashing', 'Heap / Priority Queue'],
  'valid-palindrome': ['Two Pointers', 'String Manipulation'],
  'move-zeroes': ['Two Pointers', 'Array Manipulation'],
  'sort-colors': ['Two Pointers', 'Array Manipulation'],
  'non-overlapping-intervals': ['Sorting & Intervals', 'Greedy'],
};
for (const [slug, patterns] of Object.entries(expectedRepeats)) {
  const actual = curriculum.filter((pattern) => pattern.slugs.includes(slug)).map((pattern) => pattern.title);
  check(JSON.stringify(actual) === JSON.stringify(patterns), `${slug}: expected placements ${patterns.join(' + ')}, got ${actual.join(' + ') || 'none'}`);
}

check(CURRICULUM_WEEKS.length === 8, 'schedule must have 8 weeks');
check(
  JSON.stringify(CURRICULUM_WEEKS.flatMap((week) => week.patternIds).filter((id, i, all) => all.indexOf(id) === i)) ===
    JSON.stringify(CURRICULUM.slice(0, 17).map((pattern) => pattern.id)),
  'weeks must cover the 17 patterns in PDF order',
);
check(REVISION_STEPS.map((step) => step.day).join(',') === '0,2,7,14,30', 'revision days must be 0, 2, 7, 14, 30');
check(MASTERY_SKILLS.length === 7, 'mastery checklist must have 7 skills');
check(
  problems.every((problem) => problem.learning.timeComplexity.trim().length > 0 && problem.learning.spaceComplexity.trim().length > 0),
  'a problem has no complexity information',
);
check(
  problems.every((problem) => problem.hints.length > 0 || problem.learning.intuition.trim().length > 0),
  'a problem has neither hints nor intuition',
);

// Brute-force complexity is stored per question, never borrowed from the pattern.
const missingBrute = problems.filter(
  (problem) => !problem.learning.bruteTimeComplexity?.trim() || !problem.learning.bruteSpaceComplexity?.trim(),
);
check(missingBrute.length === 0, `problems without brute-force complexity: ${missingBrute.map((p) => p.slug).join(', ')}`);
for (const problem of problems) {
  const entry = BRUTE_COMPLEXITY_BY_SLUG[problem.slug];
  check(Boolean(entry), `${problem.slug}: missing entry in BRUTE_COMPLEXITY_BY_SLUG`);
  check(
    problem.learning.bruteTimeComplexity === entry?.time && problem.learning.bruteSpaceComplexity === entry?.space,
    `${problem.slug}: brute-force complexity does not match its own entry`,
  );
}
const unknownBrute = Object.keys(BRUTE_COMPLEXITY_BY_SLUG).filter((slug) => !problems.some((p) => p.slug === slug));
check(unknownBrute.length === 0, `BRUTE_COMPLEXITY_BY_SLUG has unknown slugs: ${unknownBrute.join(', ')}`);

console.log(`\n${checks - failures}/${checks} checks passed across ${problems.length} problems.`);
if (failures > 0) process.exit(1);
