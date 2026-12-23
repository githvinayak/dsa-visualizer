import type { Problem } from '@/lib/problems/types';
import { buildCatalog } from '@/data/practice/builder';
import { arrayPatternEntries } from '@/data/practice/arrays';
import { structurePatternEntries } from '@/data/practice/structures';
import { graphDpEntries } from '@/data/practice/graphs-dp';
import { stringPatternEntries } from '@/data/practice/strings';

/**
 * Every remaining problem from the 8-week plan, in curriculum order.
 * These are practice problems: real statements, starter code and a run-with-
 * your-own-input runner. They do not claim tests or visualizations.
 */
export const catalogProblems: Problem[] = buildCatalog([
  ...arrayPatternEntries,
  ...structurePatternEntries,
  ...graphDpEntries,
  ...stringPatternEntries,
]).map((problem, index) => ({ ...problem, number: 23 + index }));
