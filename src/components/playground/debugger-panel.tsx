'use client';

import { Icon } from '@/components/ui/icon';

import { useMemo, useState } from 'react';
import type { DebugSession, DebugStep, DebugVariable } from '@/lib/debug/types';
import type { Language } from '@/lib/problems/types';

const SPEEDS = [0.5, 1, 2, 4];

interface Props {
  session: DebugSession | null;
  loading: boolean;
  language: Language;
  index: number;
  onIndex: (value: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  speed: number;
  onSpeed: (value: number) => void;
  breakpoints: number[];
  onClear: () => void;
}

function statusTone(status: DebugSession['status']): string {
  switch (status) {
    case 'ok':
      return 'bg-mint';
    case 'timeout':
    case 'limit':
      return 'bg-yellow';
    default:
      return 'bg-orange';
  }
}

function statusLabel(status: DebugSession['status']): string {
  switch (status) {
    case 'ok':
      return 'trace ready';
    case 'syntax':
      return 'syntax error';
    case 'timeout':
      return 'time limit';
    case 'limit':
      return 'step limit';
    case 'unsupported':
      return 'java not supported';
    default:
      return 'runtime error';
  }
}

function Variables({ list, previous }: { list: DebugVariable[]; previous: DebugVariable[] | null }) {
  if (list.length === 0) {
    return <p className="px-2 py-1.5 font-mono text-[10px] text-ink-faint">No variables here yet.</p>;
  }
  return (
    <table className="w-full border-collapse font-mono text-[11px]">
      <caption className="sr-only">Variable values at this step</caption>
      <tbody>
        {list.map((variable) => {
          const before = previous?.find((item) => item.name === variable.name);
          const changed = Boolean(before && before.value !== variable.value);
          return (
            <tr key={variable.name} className="border-t border-ink/15 first:border-t-0">
              <th scope="row" className="w-[38%] px-2 py-1 text-left font-normal text-ink-faint">
                {variable.name}
              </th>
              <td
                className={`break-words px-2 py-1 ${changed ? 'bg-yellow/70 font-bold' : ''}`}
                title={changed && before ? `was ${before.value}` : undefined}
              >
                {variable.value}
                {changed && before ? <span className="ml-1 font-normal text-ink-faint">(was {before.value})</span> : null}
                {variable.arrayLength !== undefined ? (
                  <span className="mt-1 block text-[10px] font-normal text-ink-soft">
                    length {variable.arrayLength} · {variable.arrayLength ? `last index ${variable.arrayLength - 1}` : 'empty'}
                  </span>
                ) : null}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function LoopTracker({ step }: { step: DebugStep }) {
  if (step.loops.length === 0) {
    return <p className="px-2 py-1.5 font-mono text-[10px] text-ink-faint">No loop is running at this step.</p>;
  }
  return (
    <div className="flex flex-col gap-2 p-2">
      {step.loops.map((loop, depth) => (
        <div key={`${loop.id}-${depth}`} className="border-2 border-ink bg-paper/50 px-2 py-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <span className="font-mono text-[10px] font-bold">
              {depth === 0 ? 'outer loop' : depth === 1 ? 'inner loop' : `loop depth ${depth + 1}`}
            </span>
            <span className="font-mono text-[10px] text-ink-soft">
              round {loop.iteration}
              {loop.done ? ' · finished' : ''}
            </span>
          </div>
          <code className="mt-0.5 block truncate font-mono text-[10px] text-ink-soft" title={loop.label}>
            {loop.label}
          </code>
          {loop.condition ? (
            <p className="mt-1 font-mono text-[10px]">
              {loop.condition} →{' '}
              <span className={`border-2 border-ink px-1 font-bold ${loop.result ? 'bg-mint' : 'bg-orange'}`}>
                {loop.result ? 'TRUE' : 'FALSE'}
              </span>
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

const LONG_RUN_STEP = 400;

export function DebuggerPanel({
  session,
  loading,
  language,
  index,
  onIndex,
  playing,
  onTogglePlay,
  speed,
  onSpeed,
  breakpoints,
  onClear,
}: Props) {
  const steps = session?.steps ?? [];
  const step = steps[index];
  const [showAdvanced, setShowAdvanced] = useState(false);

  const previous = useMemo(() => (index > 0 ? steps[index - 1] : null), [steps, index]);
  const globalsPrevious = previous?.globals ?? null;

  const nextIndex = useMemo(() => {
    if (!step) return index;
    return steps.findIndex((candidate, i) => i > index && candidate.stack.length <= step.stack.length);
  }, [steps, index, step]);

  const outIndex = useMemo(() => {
    if (!step) return -1;
    return steps.findIndex((candidate, i) => i > index && candidate.stack.length < step.stack.length);
  }, [steps, index, step]);

  const continueIndex = useMemo(() => {
    if (breakpoints.length === 0) return -1;
    return steps.findIndex((candidate, i) => i > index && breakpoints.includes(candidate.line));
  }, [steps, index, breakpoints]);

  const atStart = index <= 0;
  const atEnd = steps.length === 0 || index >= steps.length - 1;
  const jump = (value: number) => onIndex(Math.max(0, Math.min(value, Math.max(0, steps.length - 1))));

  if (language === 'java') {
    return (
      <section aria-label="Debugger" className="flex flex-col border-[3px] border-ink bg-card">
        <header className="flex items-center justify-between border-b-[3px] border-ink bg-ink px-3 py-2 text-paper">
          <span className="font-mono text-2xs font-bold uppercase tracking-[0.16em] text-paper/60">Debug</span>
          <span className="border-2 border-paper/50 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide">
            java unavailable
          </span>
        </header>
        <div className="flex flex-col gap-2 p-4">
          <h3 className="font-display text-base font-bold">Java cannot be stepped through on this machine.</h3>
          <p className="text-sm text-ink-soft">
            A real Java debugger needs an isolated Java virtual machine (JVM) with source-level control. This machine
            has no Java runtime and no Java debug service, so the Debug button is disabled for Java. JavaScript
            supports the full debugger.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="JavaScript debugger" className="flex min-h-0 flex-col border-[3px] border-ink bg-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-ink px-3 py-2 text-paper">
        <div className="flex items-center gap-2">
          <span className="font-mono text-2xs font-bold uppercase tracking-[0.16em] text-paper/60">Debug</span>
          <span className="font-mono text-[10px] text-paper/80">
            {session ? `${session.functionName}(${session.argsPreview})` : 'your code'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {session ? (
            <>
              <span className={`border-2 border-ink px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-ink ${statusTone(session.status)}`}>
                {statusLabel(session.status)}
              </span>
              <span className="font-mono text-[9px] text-paper/70">{steps.length} steps</span>
            </>
          ) : null}
          <button
            type="button"
            onClick={onClear}
            disabled={!session && !loading}
            className="border-2 border-paper/50 px-1.5 py-0.5 font-mono text-[10px] font-bold hover:border-paper disabled:opacity-40"
          >
            Stop
          </button>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center gap-2 p-4 font-mono text-xs">
          <span className="inline-block h-2.5 w-2.5 animate-pulse-ring bg-blue" aria-hidden />
          Running your code and recording each step…
        </div>
      ) : null}

      {!loading && !session ? (
        <div className="flex flex-col gap-2 p-4">
          <h3 className="font-display text-base font-bold">Nothing is recorded yet.</h3>
          <p className="text-sm text-ink-soft">
            Press <span className="font-mono font-bold">Debug</span> under the editor. Your own code runs one time and
            the debugger records what happens at each line. Then use <b>Next Step</b> and <b>Previous Step</b> to look
            around.
          </p>
          <p className="font-mono text-[10px] text-ink-faint">
            The highlighted line in the editor is the line that is running now.
          </p>
        </div>
      ) : null}

      {!loading && session && session.status !== 'ok' ? (
        <div className="border-b-[3px] border-ink bg-orange px-3 py-2">
          <p className="font-mono text-[11px] font-bold">
            {session.errorLine ? `Line ${session.errorLine}: ` : ''}
            {session.error}
          </p>
          {steps.length > 0 ? (
            <p className="mt-1 font-mono text-[10px]">
              {steps.length} steps were recorded before the run stopped. You can still step through them.
            </p>
          ) : null}
        </div>
      ) : null}

      {!loading && session && steps.length === 0 ? (
        <p className="p-4 font-mono text-xs text-ink-soft">
          {session.status === 'ok'
            ? 'The run produced no steps. Add at least one statement to the function body.'
            : 'No steps were recorded.'}
        </p>
      ) : null}

      {!loading && step ? (
        <>
          <div className="border-b-[3px] border-ink bg-yellow/70 px-3 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="border-2 border-ink bg-ink px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-paper">
                line {step.line}
              </span>
              <span className="font-mono text-[10px] text-ink-soft">
                step {index + 1} / {steps.length}
              </span>
              {step.branch ? (
                <span className="border-2 border-ink bg-card px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                  {step.branch} branch
                </span>
              ) : null}
            </div>
            <p className="mt-1 min-h-[2.5rem] text-[15px] font-medium leading-snug" aria-live="polite">
              {step.text}
            </p>
            {step.condition ? (
              <p className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                <span className="text-ink-soft">{step.condition.text}</span>
                <span className={`border-2 border-ink px-1 font-bold ${step.condition.result ? 'bg-mint' : 'bg-orange'}`}>
                  {step.condition.result ? 'TRUE' : 'FALSE'}
                </span>
              </p>
            ) : null}
            {step.returned !== undefined ? (
              <p className="mt-1 font-mono text-[10px]">
                returns <span className="border-b-2 border-ink font-bold">{step.returned}</span>
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 border-b-[3px] border-ink p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onTogglePlay}
                disabled={atEnd && !playing}
                className="btn btn-primary min-h-[44px] px-4 text-sm"
                aria-pressed={playing}
              >
                <Icon name={playing ? 'pause' : 'play'} />{playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => jump(index - 1)}
                disabled={atStart}
                className="btn btn-quiet min-h-[44px] px-3 text-sm"
                title="Go back to the previous recorded step"
                aria-label="Previous step"
              >
                <Icon name="previous" />
              </button>
              <button
                type="button"
                onClick={() => jump(nextIndex >= 0 ? nextIndex : steps.length - 1)}
                disabled={atEnd}
                className="btn btn-quiet min-h-[44px] px-3 text-sm"
                title="Go to the next step"
                aria-label="Next step"
              >
                <Icon name="next" />
              </button>
              <button
                type="button"
                onClick={() => jump(0)}
                className="btn btn-quiet min-h-[44px] px-3 text-xs"
                title="Start again from the first recorded step"
                aria-label="Restart"
              >
                <Icon name="reset" />
              </button>
              <div className="ml-auto flex items-center gap-1" role="group" aria-label="Playback speed">
                {SPEEDS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onSpeed(value)}
                    aria-pressed={speed === value}
                    className={`min-h-[32px] border-2 border-ink px-1.5 font-mono text-[10px] font-bold ${
                      speed === value ? 'bg-ink text-paper' : 'bg-card hover:bg-yellow/40'
                    }`}
                  >
                    {value}×
                  </button>
                ))}
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={Math.max(0, steps.length - 1)}
              value={Math.min(index, Math.max(0, steps.length - 1))}
              onChange={(event) => onIndex(Number(event.target.value))}
              aria-label="Step position"
              className="h-2 w-full cursor-pointer appearance-none border-2 border-ink bg-paper accent-blue"
            />
            <p className="font-mono text-[9px] text-ink-faint">
              Previous Step shows the recorded picture from that step. It cannot undo real side effects such as console
              output.
            </p>
          </div>

          <div className="grid grid-cols-1 divide-y-2 divide-ink border-b-[3px] border-ink sm:grid-cols-2 sm:divide-x-2 sm:divide-y-0">
            <div className="min-w-0">
              <h3 className="border-b-2 border-ink bg-paper/70 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">
                Variables in {step.stack[step.stack.length - 1]}()
              </h3>
              <div className="max-h-56 overflow-y-auto">
                <Variables list={step.vars} previous={previous?.vars ?? null} />
              </div>
            </div>
            <div className="min-w-0">
              <h3 className="border-b-2 border-ink bg-paper/70 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">
                Console output
              </h3>
              <pre className="max-h-56 overflow-auto p-2 font-mono text-[10px] leading-relaxed text-ink-soft">
                {session?.logs.slice(0, step.logCount).join('\n') || 'No console output yet.'}
              </pre>
            </div>
          </div>

          <div className="border-b-[3px] border-ink">
            <button
              type="button"
              onClick={() => setShowAdvanced((open) => !open)}
              aria-expanded={showAdvanced}
              className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left font-mono text-2xs font-bold uppercase tracking-wide hover:bg-yellow/30"
            >
              More details · loops, call stack, jump controls, log
              <span aria-hidden>{showAdvanced ? '−' : '+'}</span>
            </button>
            {showAdvanced ? (
              <div className="border-t-2 border-ink/20">
                <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-ink/20 p-2">
                  <button
                    type="button"
                    onClick={() => jump(index + 1)}
                    disabled={atEnd}
                    className="btn btn-quiet min-h-[36px] px-2 text-xs"
                    title="Go to the very next recorded step, inside a called function too"
                  >
                    Into function
                  </button>
                  <button
                    type="button"
                    onClick={() => jump(outIndex >= 0 ? outIndex : steps.length - 1)}
                    disabled={atEnd || step.stack.length <= 1}
                    className="btn btn-quiet min-h-[36px] px-2 text-xs"
                    title="Run until the current function returns"
                  >
                    Out of function
                  </button>
                  <button
                    type="button"
                    onClick={() => jump(continueIndex >= 0 ? continueIndex : steps.length - 1)}
                    disabled={atEnd || breakpoints.length === 0}
                    className="btn btn-quiet min-h-[36px] px-2 text-xs"
                    title={
                      breakpoints.length === 0
                        ? 'Click a line number area in the editor to set a stop point first'
                        : 'Run to the next stop point'
                    }
                  >
                    Continue to stop point
                  </button>
                  <span className="font-mono text-[9px] text-ink-faint">
                    Stop points: click the editor’s left margin to add or remove one.
                  </span>
                </div>

                <div className="grid grid-cols-1 divide-y-2 divide-ink/20 sm:grid-cols-2 sm:divide-x-2 sm:divide-y-0">
                  <div className="min-w-0">
                    <h3 className="border-b-2 border-ink/30 bg-paper/70 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">
                      Loops
                    </h3>
                    <LoopTracker step={step} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="border-b-2 border-ink/30 bg-paper/70 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">
                      Call stack
                    </h3>
                    <ol className="p-2 font-mono text-[11px]" aria-label="Call stack">
                      {[...step.stack].reverse().map((name, i) => (
                        <li key={`${name}-${i}`} className={`flex items-center gap-1.5 ${i === 0 ? 'font-bold' : 'text-ink-soft'}`}>
                          <span aria-hidden>{i === 0 ? '▸' : '·'}</span>
                          {name === 'script' ? 'global' : `${name}()`}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="border-t-2 border-ink/20">
                  <h3 className="border-b-2 border-ink/30 bg-paper/70 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">
                    Top-level variables
                  </h3>
                  <div className="max-h-40 overflow-y-auto">
                    <Variables list={step.globals} previous={globalsPrevious} />
                  </div>
                </div>

                <details className="border-t-2 border-ink/20">
                  <summary className="cursor-pointer px-3 py-2 font-mono text-2xs font-bold uppercase tracking-wide">
                    All steps ({steps.length})
                  </summary>
                  <ol className="max-h-56 overflow-y-auto border-t-2 border-ink/20">
                    {steps.slice(0, LONG_RUN_STEP).map((entry, i) => (
                      <li key={i}>
                        <button
                          type="button"
                          onClick={() => onIndex(i)}
                          className={`flex w-full gap-2 px-3 py-1 text-left font-mono text-[10px] leading-snug hover:bg-yellow/40 ${
                            i === index ? 'bg-yellow/70 font-bold' : ''
                          }`}
                        >
                          <span className="w-10 shrink-0 text-ink-faint">L{entry.line}</span>
                          <span className="truncate">{entry.text}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                  {steps.length > LONG_RUN_STEP ? (
                    <p className="border-t-2 border-ink/20 px-3 py-1 font-mono text-[9px] text-ink-faint">
                      Showing the first {LONG_RUN_STEP} steps of {steps.length}. Use the slider to reach the rest.
                    </p>
                  ) : null}
                </details>
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </section>
  );
}
