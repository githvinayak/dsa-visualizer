'use client';

import Link from 'next/link';
import { curriculum } from '@/lib/problems/registry';
import { CURRICULUM_WEEKS } from '@/lib/curriculum';
import { useProgress } from '@/lib/progress/progress-context';

export function CurriculumOverview() {
  const { statusOf, ready } = useProgress();

  return (
    <div className="flex flex-col gap-4">
      <section>
        <div className="mb-2 flex flex-wrap items-end justify-between gap-2 border-b-[3px] border-ink pb-2">
          <div>
            <p className="label-mono mb-1">The plan · 17 patterns in order</p>
            <h2 className="font-display text-2xl font-bold leading-none">Follow the path from Pattern 1 to Pattern 17</h2>
          </div>
          <Link href="/problems" className="font-mono text-xs underline decoration-2 underline-offset-4">
            Open the full plan →
          </Link>
        </div>
        <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {curriculum.map((pattern) => {
            const solved = pattern.problems.filter((problem) => statusOf(problem.id) === 'solved').length;
            const total = pattern.problems.length;
            const next = pattern.problems.find((problem) => statusOf(problem.id) !== 'solved') ?? pattern.problems[0];
            return (
              <li key={pattern.id} className="flex flex-col gap-1.5 border-[3px] border-ink bg-card p-3 shadow-brutal-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-ink-faint">
                    Pattern {String(pattern.number).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[10px] text-ink-soft">{ready ? `${solved}/${total}` : total}</span>
                </div>
                <h3 className="font-display text-base font-bold leading-tight">
                  <Link href={`/problems?pattern=${pattern.id}`} className="hover:underline">
                    {pattern.title}
                  </Link>
                </h3>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/problems/${next.slug}`}
                    className="mt-1 inline-flex min-h-[32px] items-center border-2 border-ink bg-paper px-2 font-mono text-[10px] font-bold hover:bg-yellow"
                  >
                    {solved === total ? 'Revise' : solved > 0 ? 'Continue' : 'Start'} · {next.title} →
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="border-[3px] border-ink bg-card">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b-[3px] border-ink px-3 py-2">
          <div>
            <p className="label-mono mb-0.5">Pacing guide</p>
            <h2 className="font-display text-xl font-bold leading-none">Eight-week schedule</h2>
          </div>
          <Link href="/guide" className="font-mono text-xs underline decoration-2 underline-offset-4">
            Study rules, daily plan and revision →
          </Link>
        </div>
        <div className="grid gap-px bg-ink sm:grid-cols-2 lg:grid-cols-4">
          {CURRICULUM_WEEKS.map((week) => (
            <div key={week.week} className="bg-card p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink-faint">{week.title}</p>
              <p className="mt-1 text-sm font-medium leading-snug">{week.items}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {week.patternIds.map((id) => {
                  const pattern = curriculum.find((item) => item.id === id);
                  if (!pattern) return null;
                  return (
                    <Link
                      key={`${week.week}-${id}`}
                      href={`/problems?pattern=${id}`}
                      className="border-2 border-ink bg-paper px-1.5 py-0.5 font-mono text-[9px] font-bold hover:bg-yellow"
                    >
                      P{pattern.number} · {pattern.title}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
