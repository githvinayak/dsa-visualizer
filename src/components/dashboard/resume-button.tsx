'use client';

import Link from 'next/link';
import { useProgress } from '@/lib/progress/progress-context';
import { problems } from '@/lib/problems/registry';

export function ResumeButton() {
  const { state, ready } = useProgress();
  const lastVisited = ready
    ? Object.entries(state.progress).sort(
        (a, b) => new Date(b[1].lastVisitedAt).getTime() - new Date(a[1].lastVisitedAt).getTime(),
      )[0]
    : undefined;
  const problem = lastVisited ? problems.find((item) => item.id === lastVisited[0]) : undefined;

  return (
    <Link href={problem ? `/problems/${problem.slug}` : '/problems/two-sum'} className="btn min-h-[52px] px-5 text-base">
      {problem ? `Resume ${problem.title}` : 'Resume learning'}
    </Link>
  );
}
