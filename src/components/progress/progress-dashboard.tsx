'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { curriculum, problems, getCatalogStats } from '@/lib/problems/registry';
import type { Difficulty } from '@/lib/problems/types';
import { useProgress } from '@/lib/progress/progress-context';
import { addDaysISO, daysBetweenISO, todayISO } from '@/lib/progress/types';
import { REVISION_STEPS } from '@/lib/curriculum';
import { DifficultyBadge } from '@/components/ui/difficulty-badge';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

function Bar({ value, total, tone }: { value: number; total: number; tone: string }) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  return (
    <div className="h-4 w-full border-2 border-ink bg-paper" role="img" aria-label={`${value} of ${total}`}>
      <div className={`h-full border-r-2 border-ink ${tone}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function ProgressDashboard() {
  const { state, ready, solvedCount, attemptedCount, streak, isReviewed } = useProgress();
  const stats = getCatalogStats();

  const solvedByDifficulty = useMemo(() => {
    const counts: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
    for (const problem of problems) {
      if (state.progress[problem.id]?.status === 'solved') counts[problem.difficulty] += 1;
    }
    return counts;
  }, [state.progress]);

  const patternRows = useMemo(() => {
    return curriculum.map((pattern) => {
      const solved = pattern.problems.filter((problem) => state.progress[problem.id]?.status === 'solved').length;
      return { id: pattern.id, number: pattern.number, title: pattern.title, total: pattern.problems.length, solved };
    });
  }, [state.progress]);

  const dueReviews = useMemo(() => {
    const today = todayISO();
    const rows: { id: string; slug: string; title: string; stepLabel: string; task: string; due: string; daysLeft: number }[] = [];
    for (const problem of problems) {
      const entry = state.progress[problem.id];
      if (!entry || entry.status !== 'solved' || !entry.solvedAt) continue;
      const solvedDay = todayISO(new Date(entry.solvedAt));
      for (const step of REVISION_STEPS) {
        if (step.day === 0) continue;
        if (isReviewed(problem.id, step.day)) continue;
        const due = addDaysISO(solvedDay, step.day);
        const daysLeft = daysBetweenISO(today, due);
        if (daysLeft <= 7) {
          rows.push({
            id: problem.id,
            slug: problem.slug,
            title: problem.title,
            stepLabel: step.label,
            task: step.task,
            due,
            daysLeft,
          });
        }
      }
    }
    return rows.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 12);
  }, [state.progress, state.reviews, isReviewed]);

  const masteryCounts = useMemo(
    () => curriculum.map((pattern) => pattern.id),
    [],
  );

  const last14 = useMemo(() => {
    const days: { iso: string; active: boolean; label: string }[] = [];
    const cursor = new Date();
    for (let i = 13; i >= 0; i -= 1) {
      const date = new Date(cursor);
      date.setDate(cursor.getDate() - i);
      const iso = todayISO(date);
      days.push({
        iso,
        active: state.activity.includes(iso),
        label: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      });
    }
    return days;
  }, [state.activity]);

  const recent = useMemo(
    () =>
      Object.entries(state.progress)
        .sort((a, b) => new Date(b[1].lastVisitedAt).getTime() - new Date(a[1].lastVisitedAt).getTime())
        .slice(0, 6)
        .map(([id, entry]) => ({ problem: problems.find((p) => p.id === id), entry }))
        .filter((item): item is { problem: (typeof problems)[number]; entry: (typeof state.progress)[string] } =>
          Boolean(item.problem),
        ),
    [state.progress],
  );

  const firstProblem = problems[0];

  return (
    <div className="flex flex-col gap-4">
      <header className="border-[3px] border-ink bg-card p-4 shadow-brutal">
        <p className="label-mono mb-1">Learning progress</p>
        <h1 className="font-display text-4xl font-bold uppercase leading-none sm:text-5xl">Your study record</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          Progress syncs to your Google account and follows you between browsers. Pattern
          coverage counts a question in every pattern where the plan lists it.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: 'Solved', value: ready ? solvedCount : '—', tone: 'bg-mint' },
          { label: 'In progress', value: ready ? attemptedCount : '—', tone: 'bg-yellow' },
          { label: 'Saved', value: state.bookmarks.length, tone: 'bg-pink' },
          { label: 'Day streak', value: streak, tone: 'bg-card' },
        ].map((item) => (
          <div key={item.label} className={`border-[3px] border-ink px-3 py-2 shadow-brutal-xs ${item.tone}`}>
            <div className="font-display text-3xl font-bold leading-none">{item.value}</div>
            <div className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em]">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border-[3px] border-ink bg-card p-4">
          <div className="mb-3 flex items-center justify-between border-b-[3px] border-ink pb-1.5">
            <h2 className="font-display text-lg font-bold">Pattern coverage</h2>
            <span className="font-mono text-[9px] text-ink-faint">solved / questions in pattern</span>
          </div>
          <ul className="flex flex-col gap-2">
            {patternRows.map((row) => (
              <li key={row.id}>
                <div className="mb-0.5 flex items-center justify-between gap-2 font-mono text-[10px]">
                  <Link href={`/problems?pattern=${row.id}`} className="hover:underline">
                    <span className="text-ink-faint">P{String(row.number).padStart(2, '0')}</span> {row.title}
                  </Link>
                  <span className={row.solved > 0 ? 'font-bold' : 'text-ink-faint'}>
                    {row.solved}/{row.total}
                  </span>
                </div>
                <Bar value={row.solved} total={row.total} tone="bg-blue" />
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-4">
          <section className="border-[3px] border-ink bg-card p-4">
            <div className="mb-2 flex items-center justify-between border-b-[3px] border-ink pb-1.5">
              <h2 className="font-display text-lg font-bold">Revision due</h2>
              <Link href="/guide" className="font-mono text-[10px] underline">
                Revision rules
              </Link>
            </div>
            {!ready ? (
              <p className="font-mono text-xs text-ink-faint">Loading…</p>
            ) : dueReviews.length === 0 ? (
              <p className="text-sm text-ink-soft">
                No reviews are due in the next 7 days. Solve a question and its Day 2, 7, 14 and 30 reviews appear
                here.
              </p>
            ) : (
              <ul className="flex flex-col divide-y-2 divide-ink/10">
                {dueReviews.map((row) => (
                  <li key={`${row.id}-${row.stepLabel}`}>
                    <Link href={`/problems/${row.slug}`} className="flex flex-wrap items-center gap-2 py-1.5 hover:bg-yellow/30">
                      <span className="border-2 border-ink bg-paper px-1 font-mono text-[9px] font-bold uppercase">
                        {row.stepLabel} · {row.task}
                      </span>
                      <span className="flex-1 truncate font-display text-sm font-bold">{row.title}</span>
                      <span className="font-mono text-[9px] text-ink-soft">
                        {row.daysLeft < 0 ? 'overdue' : row.daysLeft === 0 ? 'due today' : `in ${row.daysLeft} d`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="border-[3px] border-ink bg-card p-4">
            <h2 className="mb-3 border-b-[3px] border-ink pb-1.5 font-display text-lg font-bold">Difficulty coverage</h2>
            <div className="flex flex-col gap-3">
              {DIFFICULTIES.map((difficulty) => {
                const total = stats.byDifficulty[difficulty];
                const solved = solvedByDifficulty[difficulty];
                return (
                  <div key={difficulty} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <DifficultyBadge difficulty={difficulty} size="sm" />
                      <span className="font-mono text-[10px] font-bold">
                        {solved} / {total}
                      </span>
                    </div>
                    <Bar
                      value={solved}
                      total={total}
                      tone={difficulty === 'easy' ? 'bg-mint' : difficulty === 'medium' ? 'bg-yellow' : 'bg-orange'}
                    />
                  </div>
                );
              })}
            </div>

            <h2 className="mb-2 mt-5 border-b-[3px] border-ink pb-1.5 font-display text-lg font-bold">Last 14 days</h2>
            <div className="flex flex-wrap gap-1">
              {last14.map((day) => (
                <span
                  key={day.iso}
                  title={`${day.label}${day.active ? ' · studied' : ''}`}
                  className={`h-7 w-7 border-2 border-ink ${day.active ? 'bg-blue' : 'bg-paper'}`}
                  aria-label={`${day.label}${day.active ? ', studied' : ', no study'}`}
                />
              ))}
            </div>
            <p className="mt-2 font-mono text-[10px] text-ink-faint">
              A day becomes active when you open a question or run code. Current streak: {streak} day
              {streak === 1 ? '' : 's'}.
            </p>
          </section>
        </div>
      </div>

      <section className="border-[3px] border-ink bg-card p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink pb-1.5">
          <h2 className="font-display text-lg font-bold">Pattern mastery checklist</h2>
          <Link href="/guide" className="font-mono text-[10px] underline">
            Open the checklist
          </Link>
        </div>
        <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
          {masteryCounts.map((id) => {
            const pattern = curriculum.find((item) => item.id === id);
            if (!pattern) return null;
            const done = (state.mastery?.[id] ?? []).length;
            return (
              <Link
                key={id}
                href="/guide"
                className="flex items-center justify-between gap-2 border-2 border-ink bg-paper/50 px-2 py-1 font-mono text-[10px] hover:bg-yellow/40"
              >
                <span className="truncate">
                  P{String(pattern.number).padStart(2, '0')} {pattern.title}
                </span>
                <span className={done === 7 ? 'font-bold' : 'text-ink-faint'}>{done}/7 skills</span>
              </Link>
            );
          })}
        </div>
        <p className="mt-2 font-mono text-[10px] text-ink-faint">
          Solving every question in a pattern does not tick these boxes. You decide when each skill is true for you.
        </p>
      </section>

      <section className="border-[3px] border-ink bg-card">
        <div className="flex items-center justify-between border-b-[3px] border-ink px-3 py-2">
          <h2 className="font-display text-lg font-bold">Recent activity</h2>
          <Link href="/profile/saved" className="font-mono text-[10px] underline">
            Saved questions
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="p-4">
            <p className="text-sm text-ink-soft">No activity yet. Start with Pattern 01, Two Sum.</p>
            {firstProblem ? (
              <Link href={`/problems/${firstProblem.slug}`} className="btn btn-primary mt-2 min-h-[40px] px-3 text-xs">
                Start with {firstProblem.title} →
              </Link>
            ) : null}
          </div>
        ) : (
          <ul className="divide-y-2 divide-ink/15">
            {recent.map(({ problem, entry }) => (
              <li key={problem.id}>
                <Link href={`/problems/${problem.slug}`} className="flex flex-wrap items-center gap-2 px-3 py-2 hover:bg-yellow/30">
                  <span className="font-mono text-[10px] text-ink-faint">#{String(problem.number).padStart(2, '0')}</span>
                  <span className="flex-1 truncate font-display text-sm font-bold">{problem.title}</span>
                  <span className="font-mono text-[9px] text-ink-faint">{entry.attempts} run{entry.attempts === 1 ? '' : 's'}</span>
                  <span
                    className={`border-2 border-ink px-1 font-mono text-[9px] uppercase ${
                      entry.status === 'solved' ? 'bg-mint' : 'bg-pink'
                    }`}
                  >
                    {entry.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-2">
        <Link href="/problems" className="btn btn-primary min-h-[44px] px-4 text-sm">
          Continue the plan →
        </Link>
        <Link href="/profile/settings" className="btn min-h-[44px] px-4 text-sm">
          Export or reset data
        </Link>
      </div>
    </div>
  );
}
