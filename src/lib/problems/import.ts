import type { CodeLine, Difficulty, Problem, Topic } from '@/lib/problems/types';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const TOPICS = new Set<Topic>([
  'arrays',
  'strings',
  'hashing',
  'two-pointers',
  'sliding-window',
  'prefix-sum',
  'binary-search',
  'sorting',
  'recursion',
  'backtracking',
  'linked-lists',
  'stacks',
  'queues',
  'trees',
  'binary-search-trees',
  'heaps',
  'graphs',
  'dynamic-programming',
  'greedy',
  'tries',
  'bit-manipulation',
  'intervals',
]);

export interface ImportedProblemInput {
  id?: string;
  slug?: string;
  title: string;
  description: string;
  difficulty: string;
  topics?: string[];
  constraints?: string[];
  summary?: string;
  examples?: { input: string; output: string; explanation?: string }[];
  timeComplexity?: string;
  spaceComplexity?: string;
  starterJavaScript?: string;
  starterJava?: string;
  number?: number;
}

const starter = (text: string): CodeLine[] => text.split('\n').map((line) => ({ text: line }));

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Converts an external metadata record into a Problem. Imported problems are
 * metadata only: they get no visualization and no test runner, and the UI says
 * so instead of pretending otherwise.
 */
export function normalizeImportedProblem(raw: ImportedProblemInput, index: number): Problem | string {
  if (!raw || typeof raw !== 'object') return 'Entry is not an object.';
  if (!raw.title || typeof raw.title !== 'string') return 'Entry has no title.';
  if (!raw.description || typeof raw.description !== 'string') return `"${raw.title}" has no description.`;
  const difficulty = String(raw.difficulty ?? '').toLowerCase();
  if (!DIFFICULTIES.includes(difficulty as Difficulty)) {
    return `"${raw.title}" needs a difficulty of easy, medium or hard.`;
  }
  const topics = (raw.topics ?? [])
    .map((topic) => slugify(topic))
    .filter((topic): topic is Topic => TOPICS.has(topic as Topic));
  const id = raw.id ? slugify(raw.id) : slugify(raw.title);
  if (!id) return `"${raw.title}" has no usable id.`;
  const number = typeof raw.number === 'number' ? raw.number : 900 + index;

  return {
    id,
    number,
    slug: raw.slug ? slugify(raw.slug) : id,
    title: raw.title,
    difficulty: difficulty as Difficulty,
    topics,
    summary: raw.summary ?? 'Imported problem.',
    description: raw.description,
    inputFormat: 'See the problem description.',
    outputFormat: 'See the problem description.',
    constraints: raw.constraints ?? [],
    examples: raw.examples ?? [],
    hints: [],
    learning: {
      intuition: 'No learning notes were provided with this import.',
      bruteForce: 'No notes were provided with this import.',
      optimized: 'No notes were provided with this import.',
      walkthrough: [],
      timeComplexity: raw.timeComplexity ?? 'Not provided',
      spaceComplexity: raw.spaceComplexity ?? 'Not provided',
      edgeCases: [],
      commonMistakes: [],
    },
    runtime: {
      functionName: 'solve',
      defaultInput: '',
      samples: [],
      random: () => '',
      tests: [],
      parse: () => ({
        ok: false,
        error: 'This imported problem has no input runner. Add a runner and tests to the source data to run code.',
      }),
      executionNote: 'Imported metadata only: no test runner is configured.',
    },
    code: {
      javascript: starter(raw.starterJavaScript ?? 'function solve() {\n  // Add your solution.\n}'),
      java: starter(raw.starterJava ?? 'class Solution {\n    // Add your solution.\n}'),
    },
    reference: {
      javascript: starter('// No reference implementation was imported.'),
      java: starter('// No reference implementation was imported.'),
    },
    estimatedMinutes: 15,
    source: 'Imported',
    imported: true,
  };
}

export interface ImportReport {
  problems: Problem[];
  errors: string[];
}

export function importFromJson(rawText: string): ImportReport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { problems: [], errors: ['The file is not valid JSON.'] };
  }
  const list = Array.isArray(parsed) ? parsed : Array.isArray((parsed as { problems?: unknown }).problems) ? (parsed as { problems: unknown[] }).problems : null;
  if (!list) return { problems: [], errors: ['Expected an array of problems, or an object with a "problems" array.'] };
  const problems: Problem[] = [];
  const errors: string[] = [];
  list.forEach((item, i) => {
    const result = normalizeImportedProblem(item as ImportedProblemInput, i);
    if (typeof result === 'string') errors.push(`Row ${i + 1}: ${result}`);
    else problems.push(result);
  });
  return { problems, errors };
}

/** Minimal CSV parser with quoted-field support. Required headers: title,
 * description, difficulty. Optional: topics ("arrays|hashing"), constraints,
 * summary. */
export function importFromCsv(rawText: string): ImportReport {
  const rows = parseCsv(rawText);
  if (rows.length < 2) return { problems: [], errors: ['The CSV needs a header row and at least one problem.'] };
  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const required = ['title', 'description', 'difficulty'];
  for (const key of required) {
    if (!header.includes(key)) return { problems: [], errors: [`Missing required column "${key}".`] };
  }
  const problems: Problem[] = [];
  const errors: string[] = [];
  rows.slice(1).forEach((row, i) => {
    if (row.every((cell) => !cell.trim())) return;
    const record: Record<string, string> = {};
    header.forEach((key, col) => {
      record[key] = row[col] ?? '';
    });
    const result = normalizeImportedProblem(
      {
        title: record.title,
        description: record.description,
        difficulty: record.difficulty,
        topics: record.topics ? record.topics.split('|').map((t) => t.trim()) : [],
        constraints: record.constraints ? record.constraints.split('|').map((t) => t.trim()) : [],
        summary: record.summary,
      },
      i,
    );
    if (typeof result === 'string') errors.push(`Row ${i + 2}: ${result}`);
    else problems.push(result);
  });
  return { problems, errors };
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += char;
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
