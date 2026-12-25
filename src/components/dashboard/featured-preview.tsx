'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { trapTrace } from '@/data/problems/trapping-rain-water';
import TrappingRainWaterView from '@/components/visualizers/trapping-rain-water';
import type { TrapState } from '@/data/problems/trapping-rain-water';

const INPUT = '[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]';

export function FeaturedPreview({ publicPreview = false }: { publicPreview?: boolean }) {
  const trace = useMemo(() => trapTrace(INPUT), []);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (index >= trace.steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setIndex((i) => Math.min(i + 1, trace.steps.length - 1)), 520);
    return () => window.clearTimeout(timer);
  }, [playing, index, trace.steps.length]);

  const step = trace.steps[index];

  return (
    <div className="border-[3px] border-ink bg-card shadow-brutal-lg">
      <div className="flex items-center justify-between gap-2 border-b-[3px] border-ink bg-ink px-3 py-2 text-paper">
        <span className="font-mono text-2xs font-bold uppercase tracking-[0.16em] text-paper/60">Live preview</span>
        <span className="font-mono text-2xs text-paper/70">Trapping Rain Water · two pointers</span>
      </div>

      <div className="dotted-grid p-3">
        <TrappingRainWaterView steps={trace.steps} index={index} compact />
      </div>

      <div className="border-t-[3px] border-ink bg-yellow/70 px-3 py-2">
        <p className="min-h-[2.5rem] font-mono text-[11px] leading-snug" aria-live="polite">
          {step?.explanation ?? 'Press play to watch the real trace.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t-[3px] border-ink p-3">
        <button
          type="button"
          onClick={() => {
            if (index >= trace.steps.length - 1) setIndex(0);
            setPlaying((value) => !value);
          }}
          className="btn btn-primary min-h-[44px] px-4 text-sm"
          aria-pressed={playing}
        >
          {playing ? '❙❙ Pause' : index >= trace.steps.length - 1 ? '↺ Replay' : '▶ Play trace'}
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setIndex(0);
          }}
          className="btn btn-quiet min-h-[44px] px-3 text-xs"
        >
          Reset
        </button>
        <span className="ml-auto font-mono text-[10px] text-ink-soft">
          step {index + 1}/{trace.steps.length}
        </span>
        {!publicPreview ? (
          <Link href="/problems/trapping-rain-water" className="btn btn-dark min-h-[44px] px-3 text-xs">
            Open lab →
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export type { TrapState };
