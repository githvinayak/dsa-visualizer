'use client';

import { memo } from 'react';
import type { VisualizerProps } from '@/components/visualizers/shared';
import { EmptyVisualizer, Legend, Stat } from '@/components/visualizers/shared';
import type { TrapState } from '@/data/problems/trapping-rain-water';

const BAR = 42;
const GAP = 8;
const PAD = 18;
const BASELINE = 210;
const MAX_HEIGHT = 140;

function TrappingRainWaterView({ steps, index, compact = false }: VisualizerProps<TrapState>) {
  const step = steps[index] ?? steps[0];
  if (!step) return <EmptyVisualizer message="Fix the input to generate a trace." />;

  const state = step.state;
  const count = state.heights.length;
  const peak = Math.max(1, ...state.heights);
  const height = compact ? 180 : 250;
  const baseline = compact ? 150 : BASELINE;
  const maxHeightPx = compact ? 100 : MAX_HEIGHT;
  const barWidth = compact ? 26 : BAR;
  const gap = compact ? 6 : GAP;
  const totalWidth = Math.max(280, PAD * 2 + count * (barWidth + gap) - gap);

  const topFor = (value: number) => baseline - value * (maxHeightPx / peak);

  return (
    <div className="flex flex-col gap-3">
      {!compact ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Left max" value={state.leftMax} tone="mint" />
          <Stat label="Right max" value={state.rightMax} tone="pink" />
          <Stat label="Water now" value={state.total} tone="blue" />
          <Stat label="Pointers" value={`${state.left} / ${state.right}`} tone="yellow" />
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${totalWidth} ${height}`}
          role="img"
          aria-label={`Trapping rain water. Left pointer at index ${state.left}, right pointer at index ${state.right}. Total water ${state.total}.`}
          className="h-auto w-full"
          style={{ minWidth: compact ? 280 : 420, maxWidth: compact ? 420 : undefined }}
          preserveAspectRatio="xMidYMax meet"
        >
          <line
            x1={PAD - 8}
            y1={baseline}
            x2={totalWidth - PAD + 8}
            y2={baseline}
            stroke="#171717"
            strokeWidth={3}
          />
          {state.heights.map((value, i) => {
            const x = PAD + i * (barWidth + gap);
            const isActive = state.active === i;
            const barTop = topFor(value);
            const water = state.water[i] ?? 0;
            const waterTop = topFor(value + water);
            return (
              <g key={i}>
                {water > 0 ? (
                  <>
                    <rect
                      x={x}
                      y={waterTop}
                      width={barWidth}
                      height={baseline - waterTop}
                      fill="#3155E7"
                      stroke="#171717"
                      strokeWidth={2}
                      style={{ transition: 'y 220ms ease-out, height 220ms ease-out' }}
                    />
                    {!compact ? (
                      <text
                        x={x + barWidth / 2}
                        y={waterTop + (baseline - waterTop) / 2 + 4}
                        textAnchor="middle"
                        className="fill-white font-mono"
                        fontSize={11}
                        fontWeight={700}
                      >
                        {water}
                      </text>
                    ) : null}
                  </>
                ) : null}
                <rect
                  x={x}
                  y={barTop}
                  width={barWidth}
                  height={baseline - barTop}
                  fill={isActive ? '#F9E547' : '#171717'}
                  stroke="#171717"
                  strokeWidth={2}
                  style={{ transition: 'fill 160ms ease-out' }}
                />
                {!compact ? (
                  <text
                    x={x + barWidth / 2}
                    y={Math.min(barTop - 6, baseline - 4)}
                    textAnchor="middle"
                    className="fill-ink font-mono"
                    fontSize={11}
                    fontWeight={700}
                  >
                    {value}
                  </text>
                ) : null}
                {!compact ? (
                  <text
                    x={x + barWidth / 2}
                    y={baseline + 16}
                    textAnchor="middle"
                    className={`font-mono ${isActive ? 'fill-ink' : 'fill-[#7A7265]'}`}
                    fontSize={10}
                  >
                    {i}
                  </text>
                ) : null}
              </g>
            );
          })}

          {state.active !== null && !compact ? (
            <g style={{ transition: 'transform 160ms ease-out' }}>
              <text
                x={PAD + state.active * (barWidth + gap) + barWidth / 2}
                y={baseline - peak * (maxHeightPx / peak) - 18}
                textAnchor="middle"
                className="font-mono"
                fontSize={10}
                fontWeight={700}
                fill="#171717"
              >
                ▲ active
              </text>
            </g>
          ) : null}

          {Array.from({ length: count }).map((_, i) => {
            const showLeft = state.left === i && !state.phase.startsWith('done');
            const showRight = state.right === i;
            if (!showLeft && !showRight) return null;
            const x = PAD + i * (barWidth + gap) + barWidth / 2;
            const y = baseline + (compact ? 30 : 34);
            return (
              <g key={`ptr-${i}`}>
                {showLeft ? (
                  <>
                    <rect x={x - 12} y={y} width={24} height={16} fill="#3155E7" stroke="#171717" strokeWidth={2} />
                    <text x={x} y={y + 12} textAnchor="middle" className="fill-white font-mono" fontSize={10} fontWeight={700}>
                      L
                    </text>
                  </>
                ) : null}
                {showRight ? (
                  <>
                    <rect
                      x={x - 12 + (showLeft ? 26 : 0)}
                      y={y}
                      width={24}
                      height={16}
                      fill="#FF7548"
                      stroke="#171717"
                      strokeWidth={2}
                    />
                    <text
                      x={x + (showLeft ? 26 : 0)}
                      y={y + 12}
                      textAnchor="middle"
                      className="fill-ink font-mono"
                      fontSize={10}
                      fontWeight={700}
                    >
                      R
                    </text>
                  </>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      {!compact ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Legend
            items={[
              { swatch: 'bg-ink', label: 'building' },
              { swatch: 'bg-blue', label: 'water' },
              { swatch: 'bg-yellow', label: 'active' },
            ]}
          />
          <span className="chip bg-mint">total {state.total} units</span>
        </div>
      ) : null}
    </div>
  );
}

export default memo(TrappingRainWaterView);
