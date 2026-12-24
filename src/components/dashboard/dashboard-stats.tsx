'use client';

import Link from 'next/link';
import { useProgress } from '@/lib/progress/progress-context';
import { curriculum, problems } from '@/lib/problems/registry';

function StatBox({ value, label, tone }: { value: string | number; label: string; tone: string }) {
  return (
    <div className={`border-[3px] border-ink px-3 py-2 shadow-brutal-xs ${tone}`}>
      <div className="font-display text-3xl font-bold leading-none">{value}</div>
      <div className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em]">{label}</div>
    </div>
  );
}

export function DashboardStats() {
  const { solvedCount, streak, state, ready, attemptedCount } = useProgress();
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <StatBox value={ready ? solvedCount : '—'} label="questions solved" tone="bg-mint" />
      <StatBox value={streak} label="day streak" tone="bg-yellow" />
      <StatBox value={state.bookmarks.length} label="saved" tone="bg-pink" />
      <StatBox value={curriculum.length} label="patterns in the plan" tone="bg-card" />
      <div className="col-span-2 flex items-center justify-between gap-2 border-[3px] border-ink bg-blue px-3 py-2 text-white sm:col-span-4">
        <p className="font-mono text-[10px] leading-snug">
          {ready
            ? `${attemptedCount} in progress · ${solvedCount} solved · ${curriculum.length} patterns · ${problems.length} questions`
            : 'Loading your progress…'}
        </p>
        <Link href="/profile/progress" className="shrink-0 border-2 border-ink bg-card px-2 py-1 font-mono text-[10px] font-bold text-ink hover:bg-yellow">
          Progress →
        </Link>
      </div>
    </div>
  );
}

export function RecentProblems() {
  const { state, ready } = useProgress();

  const recent = Object.entries(state.progress)
    .sort((a, b) => new Date(b[1].lastVisitedAt).getTime() - new Date(a[1].lastVisitedAt).getTime())
    .slice(0, 4)
    .map(([id, entry]) => ({ problem: problems.find((p) => p.id === id), entry }))
    .filter((item): item is { problem: (typeof problems)[number]; entry: (typeof state.progress)[string] } => Boolean(item.problem));

  return (
    <div className="border-[3px] border-ink bg-card">
      <div className="flex items-center justify-between border-b-[3px] border-ink px-3 py-2">
        <h2 className="font-display text-sm font-bold">Recently explored</h2>
        <Link href="/problems" className="font-mono text-[10px] underline">
          All problems
        </Link>
      </div>
      {!ready ? (
        <p className="p-3 font-mono text-xs text-ink-faint">Loading…</p>
      ) : recent.length === 0 ? (
        <div className="p-3">
          <p className="text-sm text-ink-soft">No questions opened yet. Start with Pattern 01, Two Sum.</p>
          <Link href="/problems/two-sum" className="btn btn-primary mt-2 min-h-[40px] px-3 text-xs">
            Open Two Sum →
          </Link>
        </div>
      ) : (
        <ul className="divide-y-2 divide-ink/15">
          {recent.map(({ problem, entry }) => (
            <li key={problem.id}>
              <Link href={`/problems/${problem.slug}`} className="flex items-center gap-2 px-3 py-2 hover:bg-yellow/30">
                <span className="font-mono text-[10px] text-ink-faint">#{String(problem.number).padStart(2, '0')}</span>
                <span className="flex-1 truncate font-display text-sm font-bold">{problem.title}</span>
                <span className={`border-2 border-ink px-1 font-mono text-[9px] uppercase ${entry.status === 'solved' ? 'bg-mint' : 'bg-pink'}`}>
                  {entry.status}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
