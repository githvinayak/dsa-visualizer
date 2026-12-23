'use client';

import Link from 'next/link';
import { problems } from '@/lib/problems/registry';
import { useProgress } from '@/lib/progress/progress-context';
import { ProblemCard } from '@/components/ui/problem-card';

export function SavedProblems() {
  const { state, ready } = useProgress();
  const saved = problems.filter((problem) => state.bookmarks.includes(problem.id));

  return (
    <div className="flex flex-col gap-4">
      <header className="border-[3px] border-ink bg-card p-4 shadow-brutal">
        <p className="label-mono mb-1">Bookmarks</p>
        <h1 className="font-display text-4xl font-bold uppercase leading-none sm:text-5xl">Saved labs</h1>
        <p className="mt-2 text-sm text-ink-soft">
          {ready ? `${saved.length} saved problem${saved.length === 1 ? '' : 's'}.` : 'Loading…'} Use the star on any
          card to save it for later.
        </p>
      </header>

      {ready && saved.length === 0 ? (
        <div className="flex flex-col items-center gap-2 border-[3px] border-dashed border-ink/40 bg-card p-10 text-center">
          <span className="font-mono text-3xl" aria-hidden>
            ☆
          </span>
          <h2 className="font-display text-xl font-bold">Nothing saved yet.</h2>
          <p className="max-w-sm text-sm text-ink-soft">Save a problem from the library and it will wait for you here.</p>
          <Link href="/problems" className="btn btn-primary mt-1 min-h-[42px] px-4 text-sm">
            Browse problems →
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map((problem) => (
            <ProblemCard key={problem.id} problem={problem} />
          ))}
        </div>
      )}
    </div>
  );
}
