import vm from 'node:vm';
import type { TestCase } from '@/lib/problems/types';
import type { TestResult } from '@/lib/execution/contracts';

/**
 * Best-effort local JavaScript sandbox.
 *
 * User code runs in a fresh V8 context with no host objects, no `require`, no
 * filesystem, no network and no dynamic code generation. Arguments are passed
 * as JSON and results leave the context as JSON. A wall-clock timeout stops
 * endless loops.
 *
 * This is NOT a security boundary for untrusted multi-user traffic: V8
 * contexts share the process. A production deployment must run user code in a
 * separate container or a sandbox service (for example Judge0). The UI states
 * this limit.
 */
export const JS_TIMEOUT_MS = 1500;
const MAX_CODE_LENGTH = 20000;
const MAX_TESTS = 30;
const MAX_LOGS = 60;

interface ExecutionOutcome {
  ok: boolean;
  json?: string;
  logs: string[];
  error?: string;
  timeout?: boolean;
}

function jsonLiteral(value: unknown): string {
  return JSON.stringify(value)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function executeOne(code: string, functionName: string, args: unknown[]): ExecutionOutcome {
  const context = vm.createContext(
    {},
    {
      codeGeneration: { strings: false, wasm: false },
      microtaskMode: 'afterEvaluate',
    },
  );

  const prelude = `
    globalThis.__logs = [];
    globalThis.__json = (value) => {
      try { return JSON.stringify(value) ?? 'null'; }
      catch (error) { return JSON.stringify('[unserializable result]'); }
    };
    globalThis.console = {
      log: (...parts) => { if (__logs.length < ${MAX_LOGS}) __logs.push(parts.map((p) => typeof p === 'string' ? p : __json(p)).join(' ')); },
      info: (...parts) => console.log(...parts),
      warn: (...parts) => console.log(...parts),
      error: (...parts) => console.log(...parts),
    };
    globalThis.__args = JSON.parse(${JSON.stringify(jsonLiteral(args))});
  `;

  try {
    vm.runInContext(prelude, context, { timeout: JS_TIMEOUT_MS });
    vm.runInContext(code, context, { timeout: JS_TIMEOUT_MS, filename: 'solution.js' });
    const runner = `
      (() => {
        const fn = globalThis[${JSON.stringify(functionName)}];
        if (typeof fn !== 'function') {
          throw new Error('Define a function named ${functionName.replace(/[^a-zA-Z0-9_$]/g, '')}.');
        }
        const result = fn(...globalThis.__args);
        if (typeof result === 'function' || typeof result === 'symbol') {
          throw new Error('Return a JSON-compatible value.');
        }
        globalThis.__out = __json(result);
      })();
    `;
    vm.runInContext(runner, context, { timeout: JS_TIMEOUT_MS, filename: 'runner.js' });
    const logs = context.__logs as string[];
    const out = context.__out as string;
    return { ok: true, json: out, logs: Array.isArray(logs) ? logs.slice(0, MAX_LOGS) : [] };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const logs = Array.isArray(context.__logs) ? (context.__logs as string[]).slice(0, MAX_LOGS) : [];
    return {
      ok: false,
      logs,
      error: message,
      timeout: /timed out|Script execution timed out/i.test(message),
    };
  }
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => deepEqual(item, b[i]));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ak = Object.keys(a as object).sort();
    const bk = Object.keys(b as object).sort();
    return (
      ak.length === bk.length &&
      ak.every((key, i) => key === bk[i] && deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]))
    );
  }
  return false;
}

function matchesTest(actual: unknown, test: TestCase): boolean {
  const expected = test.expected;
  if (test.comparison === 'unordered' || test.comparison === 'unordered-groups') {
    if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
    const normalize = (values: unknown[]) => values.map((value) => {
      if (test.comparison === 'unordered-groups' && Array.isArray(value)) {
        return JSON.stringify(value.map((item) => JSON.stringify(item)).sort());
      }
      return JSON.stringify(value);
    }).sort();
    return deepEqual(normalize(actual), normalize(expected));
  }
  if (test.comparison === 'longest-palindrome') {
    const input = test.args[0];
    return typeof actual === 'string' && typeof expected === 'string' && typeof input === 'string'
      && actual.length === expected.length && input.includes(actual)
      && actual === [...actual].reverse().join('');
  }
  if (test.comparison === 'course-order') {
    if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
    if (expected.length === 0) return actual.length === 0;
    const [count, prerequisites] = test.args;
    if (typeof count !== 'number' || !Array.isArray(prerequisites) || actual.length !== count) return false;
    if (!actual.every((course) => Number.isInteger(course) && course >= 0 && course < count)) return false;
    const positions = new Map(actual.map((course, index) => [course, index]));
    return positions.size === count && prerequisites.every(([course, before]) => positions.get(before)! < positions.get(course)!);
  }
  if (test.comparison === 'peak-index') {
    const values = test.args[0];
    if (!Array.isArray(values) || typeof actual !== 'number' || !Number.isInteger(actual) || actual < 0 || actual >= values.length) return false;
    return (actual === 0 || values[actual] > values[actual - 1])
      && (actual === values.length - 1 || values[actual] > values[actual + 1]);
  }
  return deepEqual(actual, expected);
}

export interface SandboxRun {
  results: TestResult[];
  logs: string[];
  codeError?: string;
}

export function evaluateJavaScript(
  code: string,
  functionName: string,
  args: unknown[],
): { ok: true; value: unknown } | { ok: false; error?: string } {
  const outcome = executeOne(code, functionName, args);
  if (!outcome.ok) return { ok: false, error: outcome.error };
  try {
    return { ok: true, value: JSON.parse(outcome.json ?? 'null') };
  } catch {
    return { ok: false, error: 'Unserializable result.' };
  }
}

export function runJavaScriptTests(code: string, functionName: string, tests: TestCase[]): SandboxRun {
  if (code.length > MAX_CODE_LENGTH) {
    return { results: [], logs: [], codeError: `Code is too long (limit ${MAX_CODE_LENGTH} characters).` };
  }
  if (tests.length === 0) {
    return { results: [], logs: [], codeError: 'This problem has no automated tests yet.' };
  }

  const results: TestResult[] = [];
  const allLogs: string[] = [];
  const selected = tests.slice(0, MAX_TESTS);

  for (const test of selected) {
    const started = Date.now();
    let outcome: ExecutionOutcome;
    try {
      outcome = executeOne(code, functionName, test.args);
    } catch (error) {
      outcome = {
        ok: false,
        logs: [],
        error: error instanceof Error ? error.message : String(error),
      };
    }
    const durationMs = Date.now() - started;
    allLogs.push(...outcome.logs.map((line) => `[${test.name}] ${line}`));

    if (!outcome.ok) {
      if (outcome.error?.includes('__out') || outcome.error?.includes('__logs')) {
        allLogs.push(`[${test.name}] result could not be read: ${outcome.error}`);
      }
      results.push({
        name: test.name,
        hidden: Boolean(test.hidden),
        status: outcome.timeout ? 'timeout' : 'error',
        args: test.args,
        error: outcome.timeout ? `Time limit of ${JS_TIMEOUT_MS} ms exceeded.` : outcome.error,
        durationMs,
      });
      continue;
    }

    let actual: unknown;
    try {
      actual = JSON.parse(outcome.json ?? 'null');
    } catch {
      results.push({
        name: test.name,
        hidden: Boolean(test.hidden),
        status: 'error',
        args: test.args,
        error: 'The return value could not be read as JSON.',
        durationMs,
      });
      continue;
    }

    const passed = matchesTest(actual, test);
    results.push({
      name: test.name,
      hidden: Boolean(test.hidden),
      status: passed ? 'passed' : 'failed',
      args: test.args,
      expected: test.hidden ? undefined : JSON.stringify(test.expected),
      actual: test.hidden ? undefined : JSON.stringify(actual),
      durationMs,
    });
  }

  return { results, logs: allLogs };
}
