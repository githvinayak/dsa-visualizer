import vm from 'node:vm';
import { instrumentJavaScript } from '@/lib/debug/instrument';
import { buildPrelude, MAX_DEBUG_STEPS } from '@/lib/debug/prelude';
import type { DebugLoop, DebugSession, DebugStep, DebugVariable } from '@/lib/debug/types';

export const DEBUG_TIMEOUT_MS = 2000;
const MAX_CODE_LENGTH = 20000;
const MAX_VARIABLES = 30;

interface RawStep {
  line: number;
  kind: DebugStep['kind'];
  stack: string[];
  vars: [string, string, (number | null)?][];
  globals: [string, string, (number | null)?][];
  loops: DebugLoop[];
  branch?: 'then' | 'else';
  condition?: { id: string | null; text: string; result: boolean };
  returned?: string;
  loopId?: string;
  logCount: number;
}

interface RawTrace {
  steps: RawStep[];
  logs: string[];
  truncated: boolean;
}

function toVariables(list: [string, string, (number | null)?][] | undefined): DebugVariable[] {
  if (!Array.isArray(list)) return [];
  return list.slice(0, MAX_VARIABLES).map(([name, value, length]) => ({
    name,
    value,
    ...(typeof length === 'number' ? { arrayLength: length } : {}),
  }));
}

function describe(step: RawStep, lines: string[]): string {
  const sourceLine = lines[step.line - 1]?.trim() ?? '';
  switch (step.kind) {
    case 'condition':
      return `Condition: ${step.condition?.text ?? sourceLine} → ${step.condition?.result ? 'TRUE' : 'FALSE'}`;
    case 'iteration':
      return `The next iteration of the loop starts.`;
    case 'loop-end':
      return 'The loop has finished. Its condition is now false.';
    case 'call': {
      const name = step.stack[step.stack.length - 1];
      return `Call ${name}(). A new frame is pushed on the call stack.`;
    }
    case 'return':
      return `Return ${step.returned ?? 'undefined'}. The frame is popped.`;
    case 'branch':
      return `The ${step.branch ?? 'then'} branch runs. The other branch is skipped.`;
    case 'end': {
      const name = step.stack[step.stack.length - 1];
      return `End of ${name}(). The frame is popped.`;
    }
    default:
      return sourceLine || 'Statement runs.';
  }
}

function errorLine(message: string | undefined, stack: string | undefined): number | null {
  if (stack) {
    const match = stack.match(/solution\.js:(\d+)/);
    if (match) return Number(match[1]);
  }
  if (message) {
    const match = message.match(/solution\.js:(\d+)/);
    if (match) return Number(match[1]);
  }
  return null;
}

function readTrace(context: vm.Context): RawTrace | null {
  try {
    const raw = vm.runInContext('JSON.stringify(__dsaTrace)', context, { timeout: 500 });
    if (typeof raw !== 'string') return null;
    return JSON.parse(raw) as RawTrace;
  } catch {
    return null;
  }
}

/**
 * Runs the user's own JavaScript with instrumentation and returns every recorded
 * execution point. The sandbox has the same limits as a normal run: no host
 * objects, no dynamic code, a wall-clock timeout and a hard step cap.
 */
export function debugJavaScript(
  code: string,
  functionName: string,
  args: unknown[],
): DebugSession {
  const base: DebugSession = {
    status: 'ok',
    steps: [],
    logs: [],
    errorLine: null,
    functionName,
    argsPreview: args.map((arg) => JSON.stringify(arg)).join(', '),
    durationMs: 0,
    language: 'javascript',
  };

  if (code.length > MAX_CODE_LENGTH) {
    return { ...base, status: 'error', error: `Code is too long (limit ${MAX_CODE_LENGTH} characters).` };
  }
  if (JSON.stringify(args).length > 5000) {
    return { ...base, status: 'error', error: 'The arguments are too large to debug (limit 5000 characters).' };
  }

  const instrumented = instrumentJavaScript(code);
  if (!instrumented.ok) {
    return {
      ...base,
      status: 'syntax',
      error: instrumented.message,
      errorLine: instrumented.line,
    };
  }

  const context = vm.createContext(
    {},
    { codeGeneration: { strings: false, wasm: false }, microtaskMode: 'afterEvaluate' },
  );
  const started = Date.now();
  let status: DebugSession['status'] = 'ok';
  let error: string | undefined;
  let failureLine: number | null = null;

  try {
    vm.runInContext(buildPrelude(functionName), context, { timeout: DEBUG_TIMEOUT_MS });
    vm.runInContext(instrumented.code, context, { timeout: DEBUG_TIMEOUT_MS, filename: 'solution.js' });
    vm.runInContext(
      `__dsaDbg.invoke(${JSON.stringify(JSON.stringify(args))})`,
      context,
      { timeout: DEBUG_TIMEOUT_MS, filename: 'runner.js' },
    );
  } catch (caught) {
    const err = caught as { message?: string; stack?: string; __dsaLimit?: boolean };
    const message = err?.message ?? String(caught);
    if (err?.__dsaLimit || message.includes('__DSA_STEP_LIMIT__')) {
      status = 'limit';
      error = `This run passed the debugger limit of ${MAX_DEBUG_STEPS} steps. Use a smaller input to follow it step by step.`;
    } else if (/timed out|Script execution timed out/i.test(message)) {
      status = 'timeout';
      error = `The run hit the ${DEBUG_TIMEOUT_MS} ms time limit and was stopped.`;
    } else {
      status = 'error';
      error = message.replace(/^solution\.js:\d+\n/, '').trim() || 'The code stopped with an error.';
      failureLine = errorLine(message, err?.stack);
    }
  }

  const trace = readTrace(context);
  const lines = code.split('\n');
  const rawSteps = trace?.steps ?? [];
  const steps: DebugStep[] = rawSteps.map((step, index) => ({
    index,
    line: step.line,
    kind: step.kind,
    text: describe(step, lines),
    stack: Array.isArray(step.stack) ? step.stack : ['script'],
    vars: toVariables(step.vars),
    globals: toVariables(step.globals),
    loops: Array.isArray(step.loops) ? step.loops : [],
    branch: step.branch,
    condition: step.condition,
    returned: step.returned,
    loopId: step.loopId,
    logCount: step.logCount ?? 0,
  }));

  return {
    ...base,
    status,
    steps,
    logs: (trace?.logs ?? []).slice(0, 200),
    error,
    errorLine: failureLine,
    durationMs: Date.now() - started,
  };
}
