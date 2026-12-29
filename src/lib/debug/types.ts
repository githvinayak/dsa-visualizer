/**
 * Shared format for a real debugger session.
 *
 * A session is produced by running the user's own JavaScript in the sandbox
 * after source instrumentation. Every step is a snapshot of a real execution
 * point: source line, call stack, variable values, loop counters, branch taken
 * and console output length. Nothing here is pre-computed from the reference
 * solution.
 */

export type DebugStepKind =
  | 'statement'
  | 'condition'
  | 'iteration'
  | 'loop-end'
  | 'call'
  | 'return'
  | 'branch'
  | 'end';

export interface DebugVariable {
  name: string;
  value: string;
  /** Present for arrays, including arrays whose displayed contents are truncated. */
  arrayLength?: number;
}

export interface DebugLoop {
  id: string;
  label: string;
  iteration: number;
  condition: string | null;
  result: boolean | null;
  done: boolean;
}

export interface DebugCondition {
  id: string | null;
  text: string;
  result: boolean;
}

export interface DebugStep {
  index: number;
  line: number;
  kind: DebugStepKind;
  text: string;
  stack: string[];
  /** Variables of the frame that is running now. */
  vars: DebugVariable[];
  /** Top-level variables, shown separately from the function locals. */
  globals: DebugVariable[];
  loops: DebugLoop[];
  branch?: 'then' | 'else';
  condition?: DebugCondition;
  returned?: string;
  loopId?: string;
  /** How many console lines existed at this step. */
  logCount: number;
}

export type DebugStatus = 'ok' | 'error' | 'timeout' | 'syntax' | 'unsupported' | 'limit';

export interface DebugSession {
  status: DebugStatus;
  steps: DebugStep[];
  logs: string[];
  error?: string;
  /** 1-based line of the failure in the user's source, when known. */
  errorLine: number | null;
  functionName: string;
  argsPreview: string;
  durationMs: number;
  language: 'javascript' | 'java';
}
