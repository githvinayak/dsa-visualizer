import type { ProblemRuntime, TestCase } from '@/lib/problems/types';
import type { ParseResult } from '@/lib/trace/types';
import { fail, formatValue, parseIntList, previewOf } from '@/lib/problems/parse';

interface ArrayRuntimeOptions {
  functionName: string;
  defaultInput: string;
  samples: { label: string; input: string }[];
  tests: TestCase[];
  random: () => string;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  executionNote?: string;
}

export function arrayRuntime(options: ArrayRuntimeOptions): ProblemRuntime {
  const { minLength = 0, maxLength = 64, min = -100000, max = 100000 } = options;
  return {
    functionName: options.functionName,
    defaultInput: options.defaultInput,
    samples: options.samples,
    random: options.random,
    tests: options.tests,
    executionNote: options.executionNote,
    parse: (input): ParseResult => {
      const parsed = parseIntList(input, { minLength, maxLength, min, max });
      if (!parsed.ok) return fail(parsed.error);
      return { ok: true, args: [parsed.value], preview: previewOf(parsed.value) };
    },
  };
}

interface StringRuntimeOptions {
  functionName: string;
  defaultInput: string;
  samples: { label: string; input: string }[];
  tests: TestCase[];
  random: () => string;
  maxLength?: number;
  executionNote?: string;
}

export function stripQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function stringRuntime(options: StringRuntimeOptions): ProblemRuntime {
  const maxLength = options.maxLength ?? 1000;
  return {
    functionName: options.functionName,
    defaultInput: options.defaultInput,
    samples: options.samples,
    random: options.random,
    tests: options.tests,
    executionNote: options.executionNote,
    parse: (input): ParseResult => {
      const value = stripQuotes(input);
      if (value.length > maxLength) return fail(`Keep the string to ${maxLength} characters or fewer.`);
      return { ok: true, args: [value], preview: previewOf(value) };
    },
  };
}

/** JSON input with a shape check, used for grids and interval lists. */
export function jsonRuntime(options: {
  functionName: string;
  defaultInput: string;
  samples: { label: string; input: string }[];
  tests: TestCase[];
  random: () => string;
  validate: (value: unknown) => string | null;
  args: (value: unknown) => unknown[];
  executionNote?: string;
}): ProblemRuntime {
  return {
    functionName: options.functionName,
    defaultInput: options.defaultInput,
    samples: options.samples,
    random: options.random,
    tests: options.tests,
    executionNote: options.executionNote,
    parse: (input): ParseResult => {
      let value: unknown;
      try {
        value = JSON.parse(input.trim());
      } catch {
        return fail('Enter valid JSON, for example [[1, 3], [2, 6]].');
      }
      const problem = options.validate(value);
      if (problem) return fail(problem);
      const args = options.args(value);
      return { ok: true, args, preview: formatValue(args.length === 1 ? args[0] : args) };
    },
  };
}
