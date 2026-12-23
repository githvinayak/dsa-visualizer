import type { TraceStep } from '@/lib/trace/types';
import type { ComponentType } from 'react';
import type { VisualizationKind } from '@/lib/problems/types';

export interface VisualizerProps<S = unknown> {
  steps: TraceStep<S>[];
  index: number;
  compact?: boolean;
}

export type AnyVisualizer = ComponentType<VisualizerProps<unknown>>;

export function Stat({
  label,
  value,
  tone = 'card',
  hint,
}: {
  label: string;
  value: string | number;
  tone?: 'card' | 'yellow' | 'blue' | 'mint' | 'orange' | 'pink';
  hint?: string;
}) {
  const tones: Record<string, string> = {
    card: 'bg-card text-ink',
    yellow: 'bg-yellow text-ink',
    blue: 'bg-blue text-white',
    mint: 'bg-mint text-ink',
    orange: 'bg-orange text-ink',
    pink: 'bg-pink text-ink',
  };
  return (
    <div className={`border-[3px] border-ink px-2.5 py-1.5 ${tones[tone]}`}>
      <div className="label-mono !text-[9px] opacity-80">{label}</div>
      <div className="font-mono text-base font-bold leading-tight">{value}</div>
      {hint ? <div className="font-mono text-[9px] opacity-70">{hint}</div> : null}
    </div>
  );
}

export function EmptyVisualizer({ message }: { message: string }) {
  return (
    <div className="flex min-h-[220px] items-center justify-center border-[3px] border-dashed border-ink/30 bg-card/60 p-6 text-center">
      <p className="max-w-sm font-mono text-sm text-ink-soft">{message}</p>
    </div>
  );
}

export function Legend({ items }: { items: { swatch: string; label: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5 font-mono text-2xs uppercase tracking-wide text-ink-soft">
          <span className={`inline-block h-3 w-3 border-2 border-ink ${item.swatch}`} aria-hidden />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export type { VisualizationKind };
