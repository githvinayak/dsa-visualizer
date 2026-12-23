'use client';

import { memo } from 'react';
import type { VisualizerProps } from '@/components/visualizers/shared';
import { EmptyVisualizer, Legend, Stat } from '@/components/visualizers/shared';
import type { TwoSumState } from '@/data/problems/two-sum';
import type { BinarySearchState } from '@/data/problems/binary-search';
import type { KadaneState } from '@/data/problems/maximum-subarray';

function cellTone(active: boolean, done: boolean, base = 'bg-card') {
  if (active) return 'bg-yellow text-ink shadow-brutal-sm -translate-y-0.5';
  if (done) return 'bg-mint text-ink';
  return base;
}

export const TwoSumView = memo(function TwoSumView({ steps, index }: VisualizerProps<TwoSumState>) {
  const step = steps[index] ?? steps[0];
  if (!step) return <EmptyVisualizer message="Fix the input to generate a trace." />;
  const state = step.state;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Target" value={state.target} tone="yellow" />
        <Stat label="Index" value={state.index ?? '—'} tone="blue" />
        <Stat label="Need" value={state.complement ?? '—'} tone="pink" />
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex w-max items-end gap-2">
          {state.nums.map((value, i) => {
            const inPair = state.pair?.includes(i) ?? false;
            const active = state.index === i && !state.pair;
            return (
              <div key={i} className="flex w-14 flex-col items-center gap-1">
                <div
                  className={`flex h-14 w-14 items-center justify-center border-[3px] border-ink font-mono text-base font-bold transition-all ${cellTone(
                    active,
                    inPair,
                  )}`}
                >
                  {value}
                </div>
                <span className="font-mono text-2xs text-ink-faint">{i}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="label-mono mb-1.5">Map · value → index</div>
        <div className="flex min-h-[38px] flex-wrap gap-1.5">
          {state.seen.length === 0 ? (
            <span className="chip bg-card text-ink-faint">empty</span>
          ) : (
            state.seen.map((entry) => (
              <span key={entry.index} className="chip bg-mint">
                {entry.value} → {entry.index}
              </span>
            ))
          )}
        </div>
      </div>

      {state.pair ? (
        <p className="border-[3px] border-ink bg-mint px-3 py-2 font-mono text-sm font-bold">
          pair found: [{state.pair.join(', ')}] = {state.nums[state.pair[0]]} + {state.nums[state.pair[1]]} = {state.target}
        </p>
      ) : null}
    </div>
  );
});

export const BinarySearchView = memo(function BinarySearchView({ steps, index }: VisualizerProps<BinarySearchState>) {
  const step = steps[index] ?? steps[0];
  if (!step) return <EmptyVisualizer message="Fix the input to generate a trace." />;
  const state = step.state;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="low" value={state.low} tone="blue" />
        <Stat label="mid" value={state.mid ?? '—'} tone="yellow" />
        <Stat label="high" value={state.high} tone="pink" />
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex w-max items-end gap-2">
          {state.nums.map((value, i) => {
            const eliminated = state.eliminated.includes(i) && state.found !== i;
            const inRange = i >= state.low && i <= state.high;
            const isMid = state.mid === i;
            const found = state.found === i;
            return (
              <div key={i} className="flex w-12 flex-col items-center gap-1">
                <div
                  className={`flex h-12 w-12 items-center justify-center border-[3px] border-ink font-mono text-sm font-bold transition-all ${
                    found
                      ? 'bg-mint'
                      : isMid
                        ? 'bg-yellow shadow-brutal-sm -translate-y-0.5'
                        : eliminated
                          ? 'bg-paper text-ink-faint line-through opacity-60'
                          : inRange
                            ? 'bg-card'
                            : 'bg-paper text-ink-faint opacity-70'
                  }`}
                >
                  {value}
                </div>
                <div className="flex h-4 items-center gap-0.5 font-mono text-[9px] font-bold">
                  {state.low === i ? <span className="bg-blue px-1 text-white">L</span> : null}
                  {state.mid === i ? <span className="bg-yellow px-1">M</span> : null}
                  {state.high === i ? <span className="bg-orange px-1">H</span> : null}
                </div>
                <span className="font-mono text-2xs text-ink-faint">{i}</span>
              </div>
            );
          })}
        </div>
      </div>

      <Legend
        items={[
          { swatch: 'bg-yellow', label: 'mid' },
          { swatch: 'bg-blue', label: 'low' },
          { swatch: 'bg-orange', label: 'high' },
          { swatch: 'bg-paper', label: 'eliminated' },
        ]}
      />
    </div>
  );
});

export const KadaneView = memo(function KadaneView({ steps, index }: VisualizerProps<KadaneState>) {
  const step = steps[index] ?? steps[0];
  if (!step) return <EmptyVisualizer message="Fix the input to generate a trace." />;
  const state = step.state;

  const maxAbs = Math.max(1, ...state.nums.map((n) => Math.abs(n)));
  const height = 92;
  const mid = 110;
  const barWidth = 30;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Current sum" value={state.current} tone="yellow" />
        <Stat label="Best sum" value={state.best} tone="mint" />
        <Stat label="Index" value={state.index ?? '—'} tone="blue" />
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${Math.max(320, state.nums.length * (barWidth + 10) + 20)} ${mid + height + 28}`}
          className="h-auto w-full"
          style={{ minWidth: 320 }}
          role="img"
          aria-label={`Kadane scan. Current sum ${state.current}, best ${state.best}.`}
        >
          <line x1="0" y1={mid} x2="100%" y2={mid} stroke="#171717" strokeWidth={2} />
          {state.nums.map((value, i) => {
            const x = 10 + i * (barWidth + 10);
            const barHeight = Math.max(3, (Math.abs(value) / maxAbs) * height);
            const inBest = state.bestRange ? i >= state.bestRange[0] && i <= state.bestRange[1] : false;
            const inCurrent = i >= state.currentStart && state.index !== null && i <= state.index;
            const isCurrent = state.index === i;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={value >= 0 ? mid - barHeight : mid}
                  width={barWidth}
                  height={barHeight}
                  fill={isCurrent ? '#F9E547' : value >= 0 ? '#3155E7' : '#FF7548'}
                  stroke="#171717"
                  strokeWidth={2}
                  style={{ transition: 'fill 160ms ease-out' }}
                />
                <text x={x + barWidth / 2} y={mid + height + 16} textAnchor="middle" className="fill-[#7A7265] font-mono" fontSize={9}>
                  {i}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={value >= 0 ? mid - barHeight - 5 : mid + barHeight + 12}
                  textAnchor="middle"
                  className="fill-ink font-mono"
                  fontSize={10}
                  fontWeight={700}
                >
                  {value}
                </text>
                {inBest ? (
                  <rect
                    x={x - 2}
                    y={mid - height - 12}
                    width={barWidth + 4}
                    height={height + 16}
                    fill="none"
                    stroke="#171717"
                    strokeWidth={2}
                    strokeDasharray="5 3"
                  />
                ) : null}
              </g>
            );
          })}
          {state.bestRange ? (
            <text
              x={10 + state.bestRange[0] * (barWidth + 10)}
              y={mid - height - 20}
              className="fill-ink font-mono"
              fontSize={10}
              fontWeight={700}
            >
              best window
            </text>
          ) : null}
        </svg>
      </div>

      <Legend
        items={[
          { swatch: 'bg-blue', label: 'positive' },
          { swatch: 'bg-orange', label: 'negative' },
          { swatch: 'bg-yellow', label: 'current index' },
        ]}
      />
    </div>
  );
});
