'use client';

import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';
import { curriculum, getPattern } from '@/lib/problems/registry';
import type { Difficulty } from '@/lib/problems/types';
import { DifficultyBadge } from '@/components/ui/difficulty-badge';
import { BookmarkButton } from '@/components/ui/bookmark-button';
import { useProgress } from '@/lib/progress/progress-context';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

type StatusFilter = 'all' | 'unsolved' | 'solved' | 'attempted';

function ProgressBar({ value, total }: { value: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  return (
    <div className="h-2.5 w-full border-2 border-ink bg-paper" role="img" aria-label={`${value} of ${total} solved`}>
      <div className="h-full border-r-2 border-ink bg-mint" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function ProblemExplorer({ initialPattern }: { initialPattern?: string }) {
  const { state, statusOf, ready } = useProgress();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [patternId, setPatternId] = useState<string>(initialPattern && getPattern(initialPattern) ? initialPattern : 'all');
  const [difficulties, setDifficulties] = useState<Difficulty[]>([]);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [savedOnly, setSavedOnly] = useState(false);

  const matches = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    const bookmarkSet = new Set(state.bookmarks);
    return (problem: (typeof curriculum)[number]['problems'][number]): boolean => {
      if (savedOnly && !bookmarkSet.has(problem.id)) return false;
      if (difficulties.length > 0 && !difficulties.includes(problem.difficulty)) return false;
      if (status !== 'all') {
        const problemStatus = statusOf(problem.id);
        if (status === 'unsolved' && problemStatus === 'solved') return false;
        if (status === 'solved' && problemStatus !== 'solved') return false;
        if (status === 'attempted' && problemStatus !== 'attempted') return false;
      }
      if (!needle) return true;
      return [problem.title, problem.summary].join(' ').toLowerCase().includes(needle);
    };
  }, [deferredQuery, difficulties, status, savedOnly, state.bookmarks, statusOf]);

  const patternProgress = useMemo(() => {
    const map = new Map<string, { solved: number; total: number }>();
    for (const pattern of curriculum) {
      const solved = pattern.problems.filter((problem) => statusOf(problem.id) === 'solved').length;
      map.set(pattern.id, { solved, total: pattern.problems.length });
    }
    return map;
  }, [statusOf]);

  const totalSolved = useMemo(
    () => curriculum.reduce((sum, pattern) => sum + (patternProgress.get(pattern.id)?.solved ?? 0), 0),
    [patternProgress],
  );
  const totalPlacements = useMemo(() => curriculum.reduce((sum, pattern) => sum + pattern.problems.length, 0), []);

  const visiblePatterns = useMemo(() => {
    const list = patternId === 'all' ? curriculum : curriculum.filter((pattern) => pattern.id === patternId);
    return list
      .map((pattern) => ({ pattern, problems: pattern.problems.filter(matches) }))
      .filter((group) => patternId !== 'all' || group.problems.length > 0);
  }, [patternId, matches]);

  const visibleCount = visiblePatterns.reduce((sum, group) => sum + group.problems.length, 0);

  const toggleDifficulty = (value: Difficulty) =>
    setDifficulties((list) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]));

  const clearFilters = () => {
    setDifficulties([]);
    setStatus('all');
    setSavedOnly(false);
    setQuery('');
  };

  const filterCount = difficulties.length + (status !== 'all' ? 1 : 0) + (savedOnly ? 1 : 0);

  return (
    <div className="flex flex-col gap-4">
      <header className="border-[3px] border-ink bg-card p-4 shadow-brutal">
        <p className="label-mono mb-1">8-week pattern-wise plan · 17 patterns</p>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-5xl">
            Follow the plan
          </h1>
          <p className="font-mono text-[11px] text-ink-soft">
            {ready ? totalSolved : '—'} / {totalPlacements} solved · order matches the PDF
          </p>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          Pick a pattern in plan order. Questions inside each pattern stay in the PDF order. Some questions appear in
          more than one pattern, exactly as the plan lists them.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside aria-label="Plan navigation" className="flex flex-col gap-3 lg:sticky lg:top-[86px] lg:self-start">
          <div className="border-[3px] border-ink bg-card">
            <div className="border-b-[3px] border-ink p-2">
              <label htmlFor="problem-search" className="sr-only">
                Search the plan
              </label>
              <input
                id="problem-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search inside the plan…"
                className="field !py-2 !text-xs"
                autoComplete="off"
              />
            </div>
            <ol className="max-h-[52vh] overflow-y-auto border-b-2 border-ink/20 p-1.5 lg:max-h-[46vh]">
              <li>
                <button
                  type="button"
                  onClick={() => setPatternId('all')}
                  aria-pressed={patternId === 'all'}
                  className={`flex w-full items-center gap-2 border-2 px-2 py-1.5 text-left font-mono text-[11px] font-bold ${
                    patternId === 'all' ? 'border-ink bg-yellow' : 'border-transparent hover:border-ink/30'
                  }`}
                >
                  All 17 patterns
                  <span className="ml-auto text-ink-faint">{totalPlacements}</span>
                </button>
              </li>
              {curriculum.map((pattern) => {
                const progress = patternProgress.get(pattern.id) ?? { solved: 0, total: pattern.problems.length };
                const active = patternId === pattern.id;
                return (
                  <li key={pattern.id}>
                    <button
                      type="button"
                      onClick={() => setPatternId(pattern.id)}
                      aria-pressed={active}
                      className={`flex w-full items-start gap-2 border-2 px-2 py-1.5 text-left ${
                        active ? 'border-ink bg-yellow' : 'border-transparent hover:border-ink/30'
                      }`}
                    >
                      <span className="mt-0.5 w-5 shrink-0 font-mono text-[10px] font-bold text-ink-faint">
                        {String(pattern.number).padStart(2, '0')}
                      </span>
                      <span className="flex-1">
                        <span className="block font-display text-[13px] font-bold leading-tight">{pattern.title}</span>
                        <span className="mt-0.5 block font-mono text-[9px] text-ink-soft">
                          {ready ? `${progress.solved}/${progress.total} solved` : `${progress.total} problems`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="border-b-2 border-ink/20 p-2">
              <p className="label-mono mb-1.5">Difficulty</p>
              <div className="flex gap-1">
                {DIFFICULTIES.map((difficulty) => {
                  const checked = difficulties.includes(difficulty);
                  return (
                    <button
                      key={difficulty}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleDifficulty(difficulty)}
                      className={`flex-1 border-2 border-ink px-1 py-1 font-mono text-[10px] font-bold uppercase ${
                        checked ? 'bg-ink text-paper' : 'bg-card'
                      }`}
                    >
                      {difficulty}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="border-b-2 border-ink/20 p-2">
              <p className="label-mono mb-1.5">My progress</p>
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    ['all', 'All'],
                    ['unsolved', 'Not solved'],
                    ['attempted', 'In progress'],
                    ['solved', 'Solved'],
                  ] as [StatusFilter, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={status === value}
                    onClick={() => setStatus(value)}
                    className={`border-2 border-ink px-1 py-1 font-mono text-[10px] font-bold ${
                      status === value ? 'bg-blue text-white' : 'bg-card'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 p-2">
              <label className="flex cursor-pointer items-center gap-2 font-mono text-[10px]">
                <input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} className="h-3.5 w-3.5 accent-blue" />
                Saved only
              </label>
              <button
                type="button"
                onClick={clearFilters}
                disabled={filterCount === 0 && !query}
                className="font-mono text-[10px] underline disabled:opacity-40"
              >
                clear
              </button>
            </div>
          </div>
          <Link href="/guide" className="border-[3px] border-ink bg-mint px-3 py-2 font-mono text-[10px] font-bold shadow-brutal-xs hover:bg-yellow">
            Study plan, rules and revision schedule →
          </Link>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-[3px] border-ink bg-paper/60 px-3 py-1.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wide">
              {ready ? visibleCount : '—'} question{visibleCount === 1 ? '' : 's'}
              {query ? ` for “${query.trim()}”` : ''}
            </p>
            <p className="font-mono text-[10px] text-ink-faint">PDF order is always kept</p>
          </div>

          {visiblePatterns.every((group) => group.problems.length === 0) ? (
            <div className="flex flex-col items-center gap-2 border-[3px] border-dashed border-ink/40 bg-card p-10 text-center">
              <h2 className="font-display text-xl font-bold">Nothing matches these filters.</h2>
              <p className="max-w-sm text-sm text-ink-soft">Clear the search or remove a filter.</p>
              <button type="button" onClick={clearFilters} className="btn btn-primary mt-1 min-h-[40px] px-3 text-xs">
                Clear filters
              </button>
            </div>
          ) : (
            visiblePatterns.map(({ pattern, problems: list }) => {
              const progress = patternProgress.get(pattern.id) ?? { solved: 0, total: pattern.problems.length };
              return (
                <section key={pattern.id} id={pattern.id} className="border-[3px] border-ink bg-card shadow-brutal-sm">
                  <header className="border-b-[3px] border-ink bg-paper/70 px-3 py-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="font-display text-lg font-bold leading-tight">
                        <span className="mr-2 font-mono text-xs text-ink-faint">
                          Pattern {String(pattern.number).padStart(2, '0')}
                        </span>
                        {pattern.title}
                      </h2>
                      <span className="font-mono text-[10px] text-ink-soft">
                        {ready ? `${progress.solved}/${progress.total} solved` : `${pattern.problems.length} questions`}
                      </span>
                    </div>
                    <div className="mt-1.5 max-w-xs">
                      <ProgressBar value={progress.solved} total={progress.total} />
                    </div>
                  </header>
                  {list.length === 0 ? (
                    <p className="px-3 py-3 font-mono text-[11px] text-ink-faint">
                      No question in this pattern matches the current filters.
                    </p>
                  ) : (
                    <ol className="divide-y-2 divide-ink/10">
                      {list.map((problem) => {
                        const position = pattern.slugs.indexOf(problem.slug) + 1;
                        const problemStatus = statusOf(problem.id);
                        return (
                          <li key={`${pattern.id}-${problem.slug}`} className="flex items-center gap-2 px-3 py-2 hover:bg-yellow/30">
                            <span className="w-6 shrink-0 font-mono text-[10px] text-ink-faint">
                              {String(position).padStart(2, '0')}
                            </span>
                            <Link href={`/problems/${problem.slug}`} className="min-w-0 flex-1">
                              <span className="block truncate font-display text-sm font-bold">{problem.title}</span>
                              <span className="block truncate text-[11px] text-ink-soft">{problem.summary}</span>
                            </Link>
                            {problemStatus === 'solved' ? (
                              <span className="shrink-0 border-2 border-ink bg-mint px-1 font-mono text-[9px] font-bold uppercase">solved</span>
                            ) : problemStatus === 'attempted' ? (
                              <span className="shrink-0 border-2 border-ink bg-pink px-1 font-mono text-[9px] font-bold uppercase">started</span>
                            ) : null}
                            <DifficultyBadge difficulty={problem.difficulty} size="sm" />
                            <BookmarkButton problemId={problem.id} compact />
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
