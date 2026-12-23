import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { importFromCsv, importFromJson, normalizeImportedProblem, type ImportedProblemInput } from '../src/lib/problems/import';

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, '../src/data/problems/imported.json');

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith('--'));
const replace = args.includes('--replace');

if (!file) {
  console.error('Usage: bun scripts/import-problems.ts <problems.json|problems.csv> [--replace]');
  process.exit(1);
}

const path = resolve(process.cwd(), file);
let text: string;
try {
  text = readFileSync(path, 'utf8');
} catch {
  console.error(`Cannot read ${path}`);
  process.exit(1);
}

const report = extname(path).toLowerCase() === '.csv' ? importFromCsv(text) : importFromJson(text);

for (const error of report.errors) console.error(`skip · ${error}`);
if (report.problems.length === 0) {
  console.error('No valid problems found. Nothing written.');
  process.exit(1);
}

const existing: ImportedProblemInput[] = replace ? [] : JSON.parse(readFileSync(target, 'utf8'));
// Store normalized metadata so the runtime can load it without re-validating.
const normalized = report.problems.map((problem) => ({
  id: problem.id,
  slug: problem.slug,
  title: problem.title,
  description: problem.description,
  difficulty: problem.difficulty,
  topics: problem.topics,
  constraints: problem.constraints,
  examples: problem.examples,
  summary: problem.summary,
  timeComplexity: problem.learning.timeComplexity,
  spaceComplexity: problem.learning.spaceComplexity,
}));

const byId = new Map(existing.map((entry) => [entry.id ?? normalizeKey(entry.title), entry]));
for (const problem of normalized) byId.set(problem.id, problem);

const merged = Array.from(byId.values());
writeFileSync(target, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
console.log(`Imported ${normalized.length} problem(s). ${merged.length} now in imported.json.`);
console.log('Restart the dev server to load them.');

function normalizeKey(title: string) {
  return normalizeImportedProblem({ title, description: 'x', difficulty: 'easy' }, 0);
}
