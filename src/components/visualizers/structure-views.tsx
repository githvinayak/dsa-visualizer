'use client';

import { memo } from 'react';
import type { VisualizerProps } from '@/components/visualizers/shared';
import { EmptyVisualizer, Legend, Stat } from '@/components/visualizers/shared';
import type { ParenState } from '@/data/problems/valid-parentheses';
import type { ReverseListState } from '@/data/problems/reverse-linked-list';
import type { BfsState } from '@/data/problems/graph-bfs';
import type { ClimbState } from '@/data/problems/climbing-stairs';

export const StackMatchingView = memo(function StackMatchingView({ steps, index }: VisualizerProps<ParenState>) {
  const step = steps[index] ?? steps[0];
  if (!step) return <EmptyVisualizer message="Fix the input to generate a trace." />;
  const state = step.state;

  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
      <div className="flex flex-col gap-3">
        <div className="label-mono">Input</div>
        <div className="flex flex-wrap gap-1.5">
          {state.chars.map((char, i) => {
            const active = state.index === i;
            const matched = state.matchedAt === i;
            return (
              <span
                key={i}
                className={`flex h-10 w-10 items-center justify-center border-[3px] border-ink font-mono text-sm font-bold transition-all ${
                  matched ? 'bg-mint' : active ? 'bg-yellow shadow-brutal-sm -translate-y-0.5' : 'bg-card'
                }`}
              >
                {char}
              </span>
            );
          })}
        </div>
        <div className="mt-2 border-[3px] border-ink bg-card p-3">
          <div className="label-mono mb-1">Status</div>
          <p className="font-mono text-sm text-ink-soft">{state.message}</p>
        </div>
      </div>

      <div className="min-w-[130px]">
        <div className="label-mono mb-1.5">Stack · top →</div>
        <div className="flex min-h-[140px] flex-col-reverse justify-start gap-1 border-b-[3px] border-ink pb-1">
          {state.stack.length === 0 ? (
            <span className="border-[3px] border-dashed border-ink/30 px-3 py-2 text-center font-mono text-2xs text-ink-faint">
              empty
            </span>
          ) : (
            state.stack.map((char, i) => (
              <span
                key={`${char}-${i}`}
                className={`flex h-9 w-full items-center justify-center border-[3px] border-ink font-mono text-sm font-bold ${
                  i === state.stack.length - 1 ? 'bg-yellow' : 'bg-card'
                }`}
              >
                {char}
                {i === state.stack.length - 1 ? <span className="ml-2 font-mono text-[9px]">top</span> : null}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
});

export const LinkedListReverseView = memo(function LinkedListReverseView({ steps, index }: VisualizerProps<ReverseListState>) {
  const step = steps[index] ?? steps[0];
  if (!step) return <EmptyVisualizer message="Fix the input to generate a trace." />;
  const state = step.state;
  const n = state.values.length;
  const nodeW = 56;
  const gap = 58;
  const width = Math.max(320, n * (nodeW + gap) + 40);
  const height = 190;
  const y = 95;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="prev" value={state.prev === null ? 'null' : state.prev} tone="mint" />
        <Stat label="curr" value={state.curr === null ? 'null' : state.curr} tone="yellow" />
        <Stat label="next" value={state.nextNode === null ? 'null' : state.nextNode} tone="blue" />
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          style={{ minWidth: 320 }}
          role="img"
          aria-label={`Linked list reversal. prev ${state.prev}, curr ${state.curr}.`}
        >
          {state.values.map((value, i) => {
            const x = 20 + i * (nodeW + gap);
            const target = state.next[i];
            const isCurr = state.curr === i;
            const isPrev = state.prev === i;
            return (
              <g key={i}>
                {target !== null && target !== undefined ? (
                  <path
                    d={
                      target > i
                        ? `M ${x + nodeW} ${y} C ${x + nodeW + gap / 2} ${y - 52}, ${x + (target - i) * (nodeW + gap) + gap / 2} ${y - 52}, ${x + (target - i) * (nodeW + gap)} ${y}`
                        : `M ${x} ${y} C ${x - gap / 2} ${y + 52}, ${x - (i - target) * (nodeW + gap) + gap / 2} ${y + 52}, ${x - (i - target) * (nodeW + gap) + nodeW} ${y}`
                    }
                    fill="none"
                    stroke="#3155E7"
                    strokeWidth={2.5}
                    markerEnd="url(#arrow)"
                    style={{ transition: 'all 200ms ease-out' }}
                  />
                ) : null}
                <rect
                  x={x}
                  y={y - 22}
                  width={nodeW}
                  height={44}
                  fill={isCurr ? '#F9E547' : isPrev ? '#A7E8C1' : '#FFFDF7'}
                  stroke="#171717"
                  strokeWidth={3}
                />
                <text x={x + nodeW / 2} y={y + 5} textAnchor="middle" className="fill-ink font-mono" fontSize={14} fontWeight={700}>
                  {value}
                </text>
                <text x={x + nodeW / 2} y={y + 40} textAnchor="middle" className="fill-[#7A7265] font-mono" fontSize={9}>
                  node {i}
                </text>
                {isCurr ? (
                  <text x={x + nodeW / 2} y={y - 32} textAnchor="middle" className="fill-ink font-mono" fontSize={9} fontWeight={700}>
                    curr
                  </text>
                ) : null}
                {isPrev ? (
                  <text x={x + nodeW / 2} y={y + 60} textAnchor="middle" className="fill-ink font-mono" fontSize={9} fontWeight={700}>
                    prev
                  </text>
                ) : null}
              </g>
            );
          })}
          <defs>
            <marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
              <path d="M0,0 L9,4.5 L0,9 Z" fill="#3155E7" />
            </marker>
          </defs>
          {n === 0 ? (
            <text x={width / 2} y={y} textAnchor="middle" className="fill-[#7A7265] font-mono" fontSize={12}>
              empty list
            </text>
          ) : null}
        </svg>
      </div>

      <Legend
        items={[
          { swatch: 'bg-yellow', label: 'curr' },
          { swatch: 'bg-mint', label: 'prev' },
          { swatch: 'bg-card', label: 'node' },
        ]}
      />
    </div>
  );
});

export const GraphBfsView = memo(function GraphBfsView({ steps, index }: VisualizerProps<BfsState>) {
  const step = steps[index] ?? steps[0];
  if (!step) return <EmptyVisualizer message="Fix the input to generate a trace." />;
  const state = step.state;
  const n = Math.max(1, state.nodeCount);
  const width = 460;
  const height = 280;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 48;

  const positions = Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
  });

  const stateOf = (i: number) => {
    if (state.current === i) return 'current';
    if (state.visited.includes(i)) return 'visited';
    if (state.queue.includes(i)) return 'queued';
    return 'unvisited';
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Queue" value={state.queue.length ? `[${state.queue.join(',')}]` : 'empty'} tone="pink" />
        <Stat label="Visited" value={`${state.visited.length}/${n}`} tone="mint" />
        <Stat label="Order" value={state.order.length ? state.order.join('→') : '—'} tone="blue" />
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" style={{ minWidth: 320 }} role="img" aria-label="Graph traversal">
          {state.edges.map(([a, b], i) => (
            <line
              key={i}
              x1={positions[a].x}
              y1={positions[a].y}
              x2={positions[b].x}
              y2={positions[b].y}
              stroke={state.visited.includes(a) && state.visited.includes(b) ? '#171717' : '#7A7265'}
              strokeWidth={2.5}
            />
          ))}
          {positions.map((pos, i) => {
            const status = stateOf(i);
            const fill =
              status === 'current' ? '#F9E547' : status === 'visited' ? '#A7E8C1' : status === 'queued' ? '#F5A7BD' : '#FFFDF7';
            return (
              <g key={i}>
                <circle cx={pos.x} cy={pos.y} r={20} fill={fill} stroke="#171717" strokeWidth={3} />
                <text x={pos.x} y={pos.y + 5} textAnchor="middle" className="fill-ink font-mono" fontSize={13} fontWeight={700}>
                  {i}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Legend
          items={[
            { swatch: 'bg-yellow', label: 'current' },
            { swatch: 'bg-pink', label: 'in queue' },
            { swatch: 'bg-mint', label: 'visited' },
          ]}
        />
        <span className="chip">queue → [{state.queue.join(', ')}]</span>
      </div>
    </div>
  );
});

export const DpTableView = memo(function DpTableView({ steps, index }: VisualizerProps<ClimbState>) {
  const step = steps[index] ?? steps[0];
  if (!step) return <EmptyVisualizer message="Fix the input to generate a trace." />;
  const state = step.state;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Target" value={`step ${state.n}`} tone="pink" />
        <Stat label="Filling" value={state.current ?? '—'} tone="yellow" />
        <Stat label="Ways" value={state.current !== null ? state.dp[state.current] ?? '…' : state.dp[state.n] ?? '…'} tone="blue" />
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex w-max items-end gap-1.5">
          {state.dp.map((value, i) => {
            const isCurrent = state.current === i;
            const isDependency = state.dependencies.includes(i);
            return (
              <div key={i} className="flex w-12 flex-col items-center gap-1">
                <span className="h-4 font-mono text-[9px] font-bold text-ink-soft">
                  {isDependency ? 'use' : isCurrent ? 'calc' : ''}
                </span>
                <div
                  className={`flex h-12 w-12 items-center justify-center border-[3px] border-ink font-mono text-sm font-bold transition-all ${
                    isCurrent
                      ? 'bg-yellow shadow-brutal-sm -translate-y-0.5'
                      : isDependency
                        ? 'bg-pink'
                        : value === null
                          ? 'bg-paper text-ink-faint'
                          : 'bg-mint'
                  }`}
                >
                  {value === null ? '·' : value}
                </div>
                <span className="font-mono text-[10px] text-ink-faint">{i}</span>
              </div>
            );
          })}
        </div>
      </div>

      <Legend
        items={[
          { swatch: 'bg-yellow', label: 'calculating' },
          { swatch: 'bg-pink', label: 'dependency' },
          { swatch: 'bg-mint', label: 'computed' },
        ]}
      />
    </div>
  );
});
