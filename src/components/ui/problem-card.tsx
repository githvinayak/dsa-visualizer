'use client';

import Link from 'next/link';
import type { Problem } from '@/lib/problems/types';
import { TOPIC_LABELS } from '@/lib/problems/types';
import { DifficultyBadge } from '@/components/ui/difficulty-badge';
import { BookmarkButton } from '@/components/ui/bookmark-button';
import { useProgress } from '@/lib/progress/progress-context';

export function ProblemCard({ problem }: { problem: Problem }) {
  const { statusOf } = useProgress();
  const status = statusOf(problem.id);

  return (
    <article className="group relative flex h-full flex-col gap-3 border-[3px] border-ink bg-card p-4 shadow-brutal transition-all duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="border-2 border-ink bg-ink px-1.5 py-0.5 font-mono text-2xs font-bold text-paper">
            #{String(problem.number).padStart(2, '0')}
          </span>
          <DifficultyBadge difficulty={problem.difficulty} size="sm" />
          {status === 'solved' ? (
            <span className="border-2 border-ink bg-mint px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">solved</span>
          ) : status === 'attempted' ? (
            <span className="border-2 border-ink bg-pink px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">in progress</span>
          ) : null}
        </div>
        <div className="relative z-10">
          <BookmarkButton problemId={problem.id} compact />
        </div>
      </div>

      <div>
        <h3 className="font-display text-lg font-bold leading-tight">
          <Link href={`/problems/${problem.slug}`} className="before:absolute before:inset-0 before:content-['']">
            {problem.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{problem.summary}</p>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        {problem.topics.slice(0, 2).map((topic) => (
          <span key={topic} className="chip text-[9px]">
            {TOPIC_LABELS[topic]}
          </span>
        ))}
        {problem.topics.length > 2 ? <span className="font-mono text-2xs text-ink-faint">+{problem.topics.length - 2}</span> : null}
      </div>

      <div className="flex items-center justify-between border-t-2 border-dashed border-ink/20 pt-2 font-mono text-2xs text-ink-faint">
        <span>{problem.estimatedMinutes} min</span>
        {problem.visualization ? (
          <span className="flex items-center gap-1 font-bold text-ink">
            <span aria-hidden>▶</span> visual
          </span>
        ) : (
          <span>code only</span>
        )}
      </div>
    </article>
  );
}
