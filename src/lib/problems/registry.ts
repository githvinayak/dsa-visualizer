import type { Difficulty, Problem, Topic } from '@/lib/problems/types';
import { trappingRainWater } from '@/data/problems/trapping-rain-water';
import { twoSum } from '@/data/problems/two-sum';
import { binarySearch } from '@/data/problems/binary-search';
import { validParentheses } from '@/data/problems/valid-parentheses';
import { maximumSubarray } from '@/data/problems/maximum-subarray';
import { reverseLinkedList } from '@/data/problems/reverse-linked-list';
import { climbingStairs } from '@/data/problems/climbing-stairs';
import { practiceSet } from '@/data/problems/practice-set';
import { catalogProblems } from '@/data/practice';
import { normalizeImportedProblem, type ImportedProblemInput } from '@/lib/problems/import';
import importedJson from '@/data/problems/imported.json';
import { CURRICULUM, type CurriculumPatternData } from '@/lib/curriculum';
import { BRUTE_COMPLEXITY_BY_SLUG } from '@/data/practice/brute-complexity';

/**
 * Hand-built problems with a live reference trace. Only problems in the PDF
 * curriculum are registered, and the order below is not used for display.
 */
const visualized: Problem[] = [
  trappingRainWater,
  twoSum,
  binarySearch,
  validParentheses,
  maximumSubarray,
  reverseLinkedList,
  climbingStairs,
];

function loadImported(): Problem[] {
  const list = Array.isArray(importedJson) ? importedJson : [];
  const result: Problem[] = [];
  list.forEach((raw, i) => {
    const parsed = normalizeImportedProblem(raw as ImportedProblemInput, i);
    if (typeof parsed !== 'string') result.push(parsed);
  });
  return result;
}

const pool = new Map<string, Problem>();
for (const problem of [...visualized, ...practiceSet, ...catalogProblems, ...loadImported()]) {
  if (!pool.has(problem.slug)) pool.set(problem.slug, problem);
}

export interface ProblemPlacement {
  patternId: string;
  patternNumber: number;
  patternTitle: string;
  /** 1-based position inside the pattern, exactly as the PDF lists it. */
  position: number;
}

function buildCurriculum() {
  const placed = new Map<string, Problem>();
  const order: Problem[] = [];
  const firstPlacement = new Map<string, ProblemPlacement>();
  const allPlacements = new Map<string, ProblemPlacement[]>();
  const missing: string[] = [];

  for (const pattern of CURRICULUM) {
    pattern.slugs.forEach((slug, index) => {
      const source = pool.get(slug);
      if (!source) {
        missing.push(`${pattern.title}: ${slug}`);
        return;
      }
      const placement: ProblemPlacement = {
        patternId: pattern.id,
        patternNumber: pattern.number,
        patternTitle: pattern.title,
        position: index + 1,
      };
      allPlacements.set(slug, [...(allPlacements.get(slug) ?? []), placement]);
      if (!placed.has(slug)) {
        const brute = BRUTE_COMPLEXITY_BY_SLUG[slug];
        const problem: Problem = {
          ...source,
          learning: brute
            ? {
                ...source.learning,
                bruteTimeComplexity: brute.time,
                bruteSpaceComplexity: brute.space,
                bruteComplexityEstimated: Boolean(brute.estimated),
              }
            : source.learning,
          patternId: placement.patternId,
          patternNumber: placement.patternNumber,
          patternTitle: placement.patternTitle,
          patternPosition: placement.position,
        };
        placed.set(slug, problem);
        order.push(problem);
        firstPlacement.set(slug, placement);
      }
    });
  }

  // Numbers follow the first PDF placement, so "next problem" always follows
  // the curriculum. Progress and saved code use stable ids, not numbers.
  const numbered = order.map((problem, index) => ({ ...problem, number: index + 1 }));

  const patterns = CURRICULUM.map((pattern) => ({
    ...pattern,
    problems: pattern.slugs
      .map((slug) => numbered.find((problem) => problem.slug === slug))
      .filter((problem): problem is Problem => Boolean(problem)),
  }));

  return { problems: numbered, patterns, firstPlacement, allPlacements, missing };
}

const built = buildCurriculum();

export const problems: Problem[] = built.problems;

export interface CurriculumPatternView extends CurriculumPatternData {
  problems: Problem[];
}

/** The 17 PDF patterns in order, each with its problems in PDF order. */
export const curriculum: CurriculumPatternView[] = built.patterns;

/** Slugs referenced by the curriculum that have no problem record. Should stay empty. */
export const missingCurriculumSlugs: string[] = built.missing;

const bySlug = new Map(problems.map((p) => [p.slug, p]));
const byId = new Map(problems.map((p) => [p.id, p]));
const byPattern = new Map(curriculum.map((pattern) => [pattern.id, pattern]));

export function getProblem(slug: string): Problem | undefined {
  return bySlug.get(slug);
}

export function getProblemById(id: string): Problem | undefined {
  return byId.get(id);
}

export function getPattern(id: string): CurriculumPatternView | undefined {
  return byPattern.get(id);
}

export function getPlacements(slug: string): ProblemPlacement[] {
  return built.allPlacements.get(slug) ?? [];
}

export function getFirstPlacement(slug: string): ProblemPlacement | undefined {
  return built.firstPlacement.get(slug);
}

export interface Neighbours {
  prev?: Problem;
  next?: Problem;
  /** Pattern of the current placement (defaults to the first placement). */
  pattern?: CurriculumPatternView;
  position?: number;
  prevSlice?: string;
  nextSlice?: string;
}

/**
 * Previous and next problem in curriculum order. Pass a pattern id when the
 * problem sits in more than one pattern, so navigation stays inside that
 * pattern first and continues into the next pattern.
 */
export function getNeighbours(slug: string, patternId?: string): Neighbours {
  const pattern = (patternId ? byPattern.get(patternId) : undefined) ?? byPattern.get(getFirstPlacement(slug)?.patternId ?? '');
  if (!pattern) return {};
  const position = pattern.problems.findIndex((p) => p.slug === slug);
  if (position < 0) return {};
  const patternIndex = curriculum.findIndex((item) => item.id === pattern.id);
  let prevEntry: { problem: Problem; pattern: CurriculumPatternView; index: number } | undefined;
  let nextEntry: { problem: Problem; pattern: CurriculumPatternView; index: number } | undefined;
  if (position > 0) {
    prevEntry = { problem: pattern.problems[position - 1], pattern, index: position - 1 };
  } else if (patternIndex > 0) {
    const before = curriculum[patternIndex - 1];
    const last = before.problems[before.problems.length - 1];
    if (last) prevEntry = { problem: last, pattern: before, index: before.problems.length - 1 };
  }
  if (position < pattern.problems.length - 1) {
    nextEntry = { problem: pattern.problems[position + 1], pattern, index: position + 1 };
  } else if (patternIndex >= 0 && patternIndex < curriculum.length - 1) {
    const after = curriculum[patternIndex + 1];
    const first = after.problems[0];
    if (first) nextEntry = { problem: first, pattern: after, index: 0 };
  }
  return {
    prev: prevEntry?.problem,
    next: nextEntry?.problem,
    pattern,
    position: position + 1,
    prevSlice: prevEntry ? `${prevEntry.pattern.title} · #${prevEntry.index + 1}` : undefined,
    nextSlice: nextEntry ? `${nextEntry.pattern.title} · #${nextEntry.index + 1}` : undefined,
  };
}

export interface CatalogStats {
  total: number;
  visualized: number;
  byDifficulty: Record<Difficulty, number>;
  topics: { topic: Topic; count: number }[];
  estimatedMinutes: number;
}

export function getCatalogStats(): CatalogStats {
  const byDifficulty: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
  const topicCounts = new Map<Topic, number>();
  let visualizedCount = 0;
  let minutes = 0;
  for (const problem of problems) {
    byDifficulty[problem.difficulty] += 1;
    if (problem.visualization) visualizedCount += 1;
    minutes += problem.estimatedMinutes;
    for (const topic of problem.topics) {
      topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1);
    }
  }
  return {
    total: problems.length,
    visualized: visualizedCount,
    byDifficulty,
    topics: Array.from(topicCounts.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic)),
    estimatedMinutes: minutes,
  };
}

export function getTopicCounts(): { topic: Topic; count: number }[] {
  return getCatalogStats().topics;
}
