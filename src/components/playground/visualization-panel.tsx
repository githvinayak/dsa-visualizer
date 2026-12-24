'use client';

import { Icon } from '@/components/ui/icon';

import { useMemo } from 'react';
import type { Problem } from '@/lib/problems/types';
import type { TraceStep } from '@/lib/trace/types';
import { getVisualizer } from '@/components/visualizers';
import type { VisualizerProps } from '@/components/visualizers/shared';

interface Props {
  problem: Problem;
  input: string;
  onInput: (value: string) => void;
  inputError: string | null;
  steps: TraceStep<unknown>[];
  index: number;
  onIndex: (value: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  speed: number;
  onSpeed: (value: number) => void;
  onRandom: () => void;
  onResetInput: () => void;
}

const SPEEDS = [0.5, 1, 1.5, 2];

export function VisualizationPanel({
  problem,
  input,
  onInput,
  inputError,
  steps,
  index,
  onIndex,
  playing,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  speed,
  onSpeed,
  onRandom,
  onResetInput,
}: Props) {
  const visualization = problem.visualization;
  const Visualizer = useMemo(() => (visualization ? getVisualizer(visualization.kind) : null), [visualization]);
  const step = steps[index];
  const atStart = index <= 0;
  const atEnd = steps.length === 0 || index >= steps.length - 1;

  return (
    <section aria-label="Algorithm visualization" className="flex min-h-0 flex-col border-[3px] border-ink bg-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-ink px-3 py-2 text-paper">
        <div className="flex items-center gap-2">
          <span className="font-mono text-2xs font-bold uppercase tracking-[0.16em] text-paper/60">Visualize</span>
          <h2 className="font-display text-sm font-bold">{visualization ? visualization.title : 'No visualization yet'}</h2>
        </div>
        {visualization ? (
          <span
            className="border-2 border-paper/50 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-paper/80"
            title={visualization.method}
          >
            reference trace
          </span>
        ) : null}
      </header>

      {!visualization ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="border-[3px] border-ink bg-paper px-4 py-3 font-mono text-3xl" aria-hidden>
            [ ? ]
          </div>
          <h3 className="font-display text-lg font-bold">Visualization is not available for this problem.</h3>
          <p className="max-w-md text-sm text-ink-soft">
            {problem.runtime.tests.length === 0
              ? 'This imported question has no test cases configured yet. Add tests before running it. No animation is shown because there is no algorithm-specific trace for it.'
              : 'This problem still works as a normal playground: read the statement, write JavaScript or Java, and run the tests. No animation is shown because there is no algorithm-specific trace for it.'}
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2 border-b-[3px] border-ink bg-paper/60 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="playground-input" className="label-mono">
                Input
              </label>
              <input
                id="playground-input"
                value={input}
                onChange={(event) => onInput(event.target.value)}
                spellCheck={false}
                className={`field flex-1 ${inputError ? 'border-orange' : ''} min-w-[180px]`}
                aria-invalid={Boolean(inputError)}
                aria-describedby={inputError ? 'input-error' : undefined}
              />
              <button type="button" onClick={onRandom} aria-label="Random input" title="Random input" className="btn btn-quiet min-h-[38px] px-2.5 text-xs">
                <Icon name="shuffle" />
              </button>
              <button type="button" onClick={onResetInput} aria-label="Restore default input" title="Restore default input" className="btn btn-quiet min-h-[38px] px-2.5 text-xs">
                <Icon name="reset" />
              </button>
            </div>
            {inputError ? (
              <p id="input-error" className="border-2 border-ink bg-orange px-2 py-1 font-mono text-xs" role="alert">
                {inputError}
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="label-mono">Samples</span>
                {problem.runtime.samples.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => onInput(sample.input)}
                    className="border-2 border-ink bg-card px-1.5 py-0.5 font-mono text-[10px] hover:bg-yellow"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="dotted-grid flex-1 overflow-x-auto p-3">
            {Visualizer && steps.length > 0 ? (
              <Visualizer steps={steps} index={index} />
            ) : (
              <div className="flex min-h-[200px] items-center justify-center text-center font-mono text-sm text-ink-soft">
                {inputError ? inputError : 'No steps to show.'}
              </div>
            )}
          </div>

          <div className="border-t-[3px] border-ink">
            <div className="border-b-[3px] border-ink bg-yellow/70 px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="border-2 border-ink bg-ink px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-paper">
                  {step?.operation ?? 'idle'}
                </span>
                <span className="font-mono text-[10px] text-ink-soft">
                  step {steps.length ? index + 1 : 0} / {steps.length}
                </span>
              </div>
              <p className="mt-1 min-h-[2.5rem] text-sm font-medium leading-snug" aria-live="polite" aria-atomic="true">
                {step?.explanation ?? 'Run the algorithm to see each state.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 border-b-[3px] border-ink px-3 py-2 font-mono text-[11px]">
              {step
                ? Object.entries(step.variables ?? {}).map(([key, value]) => (
                    <span key={key} className="inline-flex items-baseline gap-1">
                      <span className="text-ink-faint">{key}</span>
                      <span className="border-b-2 border-ink font-bold">{String(value)}</span>
                    </span>
                  ))
                : null}
            </div>

            <div className="flex flex-col gap-2 p-3">
              <input
                type="range"
                min={0}
                max={Math.max(0, steps.length - 1)}
                value={Math.min(index, Math.max(0, steps.length - 1))}
                onChange={(event) => onIndex(Number(event.target.value))}
                disabled={steps.length === 0}
                aria-label="Trace position"
                className="h-2 w-full cursor-pointer appearance-none border-2 border-ink bg-paper accent-blue"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onReset}
                  className="btn btn-quiet min-h-[44px] px-3 text-xs"
                  aria-label="Reset to first step"
                  title="Reset to first step"
                >
                  <Icon name="reset" />
                </button>
                <button
                  type="button"
                  onClick={onStepBack}
                  disabled={atStart}
                  className="btn btn-quiet min-h-[44px] px-3 text-xs"
                  aria-label="Step backward"
                  title="Step backward"
                >
                  <Icon name="previous" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  disabled={steps.length === 0}
                  className="btn btn-primary min-h-[48px] flex-1 px-4 text-sm sm:flex-none sm:min-w-[128px]"
                  aria-pressed={playing}
                >
                  <Icon name={playing ? 'pause' : atEnd && steps.length > 0 ? 'reset' : 'play'} />
                  {playing ? 'Pause' : atEnd && steps.length > 0 ? 'Run again' : 'Run'}
                </button>
                <button
                  type="button"
                  onClick={onStepForward}
                  disabled={atEnd}
                  className="btn btn-quiet min-h-[44px] px-3 text-xs"
                  aria-label="Step forward"
                  title="Step forward"
                >
                  <Icon name="next" />
                </button>
                <div className="ml-auto flex items-center gap-1" role="group" aria-label="Playback speed">
                  <span className="label-mono mr-1 hidden sm:inline">Speed</span>
                  {SPEEDS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => onSpeed(value)}
                      aria-pressed={speed === value}
                      className={`min-h-[36px] border-2 border-ink px-2 font-mono text-[10px] font-bold ${
                        speed === value ? 'bg-ink text-paper' : 'bg-card hover:bg-yellow/40'
                      }`}
                    >
                      {value}×
                    </button>
                  ))}
                </div>
              </div>
              <p className="font-mono text-[10px] text-ink-faint">
                Keys: Space play/pause · ← → step · animations respect reduced-motion settings
              </p>
            </div>

            {steps.length > 0 ? (
              <details className="border-t-[3px] border-ink">
                <summary className="cursor-pointer px-3 py-2 font-mono text-2xs font-bold uppercase tracking-wide">
                  Trace log ({steps.length} steps)
                </summary>
                <ol className="max-h-44 overflow-y-auto border-t-2 border-ink/20">
                  {steps.map((entry, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => onIndex(i)}
                        className={`flex w-full gap-2 px-3 py-1 text-left font-mono text-[10px] leading-snug hover:bg-yellow/40 ${
                          i === index ? 'bg-yellow/70 font-bold' : ''
                        }`}
                      >
                        <span className="w-6 shrink-0 text-ink-faint">{i + 1}</span>
                        <span>{entry.explanation}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}
          </div>

          {visualization ? (
            <p className="border-t-[3px] border-ink px-3 py-1.5 font-mono text-[9px] leading-snug text-ink-faint">
              {visualization.method}
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}

export type { VisualizerProps };
