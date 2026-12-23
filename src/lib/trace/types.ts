/**
 * Shared execution-trace format.
 *
 * A trace is a deterministic list of algorithm states produced by a reference
 * implementation. Visualizers read states only — they never run algorithm logic
 * themselves. This keeps algorithm logic, trace production and rendering
 * separate, and lets every problem reuse the same playback controls.
 */

export type TraceOperation =
  | 'init'
  | 'compare'
  | 'move'
  | 'update'
  | 'compute'
  | 'push'
  | 'pop'
  | 'visit'
  | 'swap'
  | 'found'
  | 'complete';

export type TraceValue = string | number | boolean | null;

export interface TraceStep<S = unknown> {
  /** Stable key of the source line this step belongs to. Resolved to a real
   * line number per language by `buildReference`. */
  lineKey: string;
  operation: TraceOperation;
  /** One sentence generated from the real state of the algorithm. */
  explanation: string;
  /** Scalar variables shown in the variable inspector. */
  variables: Record<string, TraceValue>;
  /** Problem-specific snapshot of the data structure state. */
  state: S;
}

export interface TraceResult<S = unknown> {
  steps: TraceStep<S>[];
  /** Final human-readable answer, for example "6 units". */
  result: string;
}

export type ParseResult =
  | { ok: true; args: unknown[]; preview: string }
  | { ok: false; error: string };
