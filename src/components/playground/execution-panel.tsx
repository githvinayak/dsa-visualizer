'use client';

import { Icon } from '@/components/ui/icon';

import type { DebugSession } from '@/lib/debug/types';
import type { Language, Problem } from '@/lib/problems/types';
import { ExecutionView } from '@/components/visualizers/execution-view';

const SPEEDS = [0.5, 1, 2, 4];

interface Props {
  problem: Problem;
  language: Language;
  code: string;
  session: DebugSession | null;
  loading: boolean;
  index: number;
  onIndex: (value: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  speed: number;
  onSpeed: (value: number) => void;
  onRun: () => void;
  onStop: () => void;
}

/**
 * Visualizer for questions that have no algorithm-specific trace yet. It runs
 * the learner's own JavaScript with the example arguments and draws the real
 * values at every step.
 */
export function ExecutionPanel({
  problem,
  language,
  code,
  session,
  loading,
  index,
  onIndex,
  playing,
  onTogglePlay,
  speed,
  onSpeed,
  onRun,
  onStop,
}: Props) {
  const steps = session?.steps ?? [];
  const step = steps[index];
  const atStart = index <= 0;
  const atEnd = steps.length === 0 || index >= steps.length - 1;
  const argsHint = JSON.stringify(
    problem.runtime.tests.find((test) => !test.hidden)?.args ?? problem.runtime.tests[0]?.args ?? [],
  );

  return (
    <section aria-label="Execution visualization" className="flex min-h-0 flex-col border-[3px] border-ink bg-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-ink px-3 py-2 text-paper">
        <div className="flex items-center gap-2">
          <span className="font-mono text-2xs font-bold uppercase tracking-[0.16em] text-paper/60">Visualize</span>
          <h2 className="font-display text-sm font-bold">Execution visualizer · your code</h2>
        </div>
        <span
          className="border-2 border-paper/50 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-paper/80"
          title="Each step comes from running your JavaScript in the sandbox. Values are the real runtime values."
        >
          live execution trace
        </span>
      </header>

      {language === 'java' ? (
        <div className="flex flex-col gap-2 p-4">
          <h3 className="font-display text-base font-bold">Java cannot be visualized on this machine.</h3>
          <p className="text-sm text-ink-soft">
            This visualizer runs JavaScript. Java has no runtime on this machine, so switch the language to
            JavaScript in the code panel to see your code run step by step.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1.5 border-b-[3px] border-ink bg-paper/60 px-3 py-2">
            <p className="text-sm text-ink-soft">
              This question has no algorithm-specific diagram yet. Instead, the visualizer runs{' '}
              <span className="font-mono text-[11px] font-bold text-ink">
                {problem.runtime.functionName}({argsHint})
              </span>{' '}
              with your JavaScript and shows the real values at every line. It runs again when you change the code.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRun}
                disabled={loading}
                className="btn btn-quiet min-h-[36px] px-2.5 text-xs"
              >
                {loading ? 'Running…' : session ? '↻ Run trace again' : '▶ Run trace'}
              </button>
              {session ? (
                <span className="font-mono text-[10px] text-ink-soft">
                  {session.functionName}({session.argsPreview})
                </span>
              ) : null}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 p-4 font-mono text-xs">
              <span className="inline-block h-2.5 w-2.5 animate-pulse-ring bg-blue" aria-hidden />
              Running your code and recording each step…
            </div>
          ) : null}

          {!loading && session && session.status !== 'ok' ? (
            <div className="border-b-[3px] border-ink bg-orange px-3 py-2">
              <p className="font-mono text-[11px] font-bold">
                {session.errorLine ? `Line ${session.errorLine}: ` : ''}
                {session.error}
              </p>
              {session.status === 'error' && /No function named/i.test(session.error ?? '') ? (
                <p className="mt-1 text-sm">
                  Write your solution in the code panel with the function name{' '}
                  <span className="font-mono font-bold">{problem.runtime.functionName}</span>. Then the trace appears
                  here.
                </p>
              ) : null}
              {steps.length > 0 ? (
                <p className="mt-1 font-mono text-[10px]">
                  {steps.length} steps were recorded before the run stopped. You can still step through them.
                </p>
              ) : null}
            </div>
          ) : null}

          {!loading && session && steps.length === 0 && session.status === 'ok' ? (
            <p className="border-b-[3px] border-ink p-3 font-mono text-xs text-ink-soft">
              Your function ran but recorded no steps. Add at least one statement to its body.
            </p>
          ) : null}

          {!loading && !session ? (
            <div className="p-4">
              <p className="max-w-lg text-sm text-ink-soft">
                Write your solution in the code panel. The visualizer runs it with the example arguments and shows
                every step: the current line, loop rounds and the real values of arrays, strings and maps.
              </p>
            </div>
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
                    disabled={steps.length === 0}
                    className="btn btn-primary min-h-[44px] px-4 text-sm"
                    aria-pressed={playing}
                  >
                    <Icon name={playing ? 'pause' : 'play'} />{playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onIndex(Math.max(0, index - 1))}
                    disabled={atStart}
                    className="btn btn-quiet min-h-[44px] px-3 text-sm"
                    aria-label="Previous step" title="Previous step"
                  >
                    <Icon name="previous" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onIndex(Math.min(steps.length - 1, index + 1))}
                    disabled={atEnd}
                    className="btn btn-quiet min-h-[44px] px-3 text-sm"
                    aria-label="Next step" title="Next step"
                  >
                    <Icon name="next" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onIndex(0)}
                    disabled={atStart && !playing}
                    className="btn btn-quiet min-h-[44px] px-3 text-sm"
                    aria-label="Restart" title="Restart"
                  >
                    <Icon name="reset" />
                  </button>
                  <button
                    type="button"
                    onClick={onStop}
                    className="btn btn-quiet min-h-[44px] px-3 text-sm"
                    aria-label="Stop" title="Stop"
                  >
                    <Icon name="stop" />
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
                  aria-label="Trace position"
                  className="h-2 w-full cursor-pointer appearance-none border-2 border-ink bg-paper accent-blue"
                />
              </div>

              <div className="dotted-grid flex-1 overflow-x-auto p-3">
                <ExecutionView session={session} index={index} code={code} />
              </div>

              <p className="border-t-[3px] border-ink px-3 py-1.5 font-mono text-[9px] leading-snug text-ink-faint">
                Steps come from running your own JavaScript. The highlighted line is the line that runs now.
              </p>
            </>
          ) : null}
        </>
      )}
    </section>
  );
}
