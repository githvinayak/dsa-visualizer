'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { ProfileAvatar } from '@/components/profile/profile-avatar';
import { useProgress } from '@/lib/progress/progress-context';
import { problems, getCatalogStats } from '@/lib/problems/registry';
import { Icon } from '@/components/ui/icon';

export function ProfileDashboard() {
  const { data: session } = useSession();
  const { state, ready, solvedCount, attemptedCount, streak } = useProgress();
  const runs = state.runs ?? [];
  const total = getCatalogStats().total;
  const successfulRuns = runs.filter((run) => run.success).length;
  const averageMs = runs.length ? Math.round(runs.reduce((sum, run) => sum + run.durationMs, 0) / runs.length) : 0;
  const recentRuns = useMemo(() => [...runs].reverse().slice(0, 8), [runs]);
  const recentProblems = useMemo(() => Object.entries(state.progress)
    .sort((a, b) => new Date(b[1].lastVisitedAt).getTime() - new Date(a[1].lastVisitedAt).getTime())
    .slice(0, 6)
    .map(([id, entry]) => ({ problem: problems.find((problem) => problem.id === id), entry }))
    .filter((item) => item.problem !== undefined), [state.progress]);

  const stats = [
    { label: 'Solved', value: `${solvedCount} / ${total}`, tone: 'bg-mint' },
    { label: 'In progress', value: attemptedCount, tone: 'bg-yellow' },
    { label: 'Day streak', value: streak, tone: 'bg-card' },
    { label: 'Saved', value: state.bookmarks.length, tone: 'bg-pink' },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <header className="flex flex-wrap items-center gap-4 border-[3px] border-ink bg-card p-4 shadow-brutal">
        <ProfileAvatar name={session?.user?.name ?? session?.user?.email} image={session?.user?.image} large />
        <div className="min-w-0 flex-1">
          <p className="label-mono mb-1">Your profile</p>
          <h1 className="break-words font-display text-3xl font-bold">{session?.user?.name ?? 'Google user'}</h1>
          <p className="break-all font-mono text-xs text-ink-soft">{session?.user?.email}</p>
        </div>
        <button type="button" onClick={() => void signOut({ redirectTo: '/' })} className="btn min-h-[40px] px-3 text-xs hover:bg-pink" aria-label="Sign out" title="Sign out">
          <Icon name="logout" />
        </button>
      </header>

      <section aria-label="Profile statistics" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className={`border-[3px] border-ink p-3 shadow-brutal-xs ${item.tone}`}>
            <div className="font-display text-3xl font-bold">{ready ? item.value : '—'}</div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wide">{item.label}</div>
          </div>
        ))}
      </section>

      <section className="border-[3px] border-ink bg-card p-4">
        <h2 className="mb-3 border-b-[3px] border-ink pb-1.5 font-display text-xl font-bold">Recent run statistics</h2>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs">
          <div className="border-2 border-ink bg-paper p-2"><strong className="block text-lg">{ready ? runs.length : '—'}</strong>Runs</div>
          <div className="border-2 border-ink bg-paper p-2"><strong className="block text-lg">{ready && runs.length ? `${Math.round(successfulRuns / runs.length * 100)}%` : '—'}</strong>Passed</div>
          <div className="border-2 border-ink bg-paper p-2"><strong className="block text-lg">{ready && runs.length ? `${averageMs} ms` : '—'}</strong>Avg. response</div>
        </div>
        <p className="mt-2 font-mono text-[10px] text-ink-faint">Based on up to 500 recent runs. Response time includes the request to the app server.</p>
        {ready && recentRuns.length > 0 ? (
          <ul className="mt-3 divide-y-2 divide-ink/15 border-2 border-ink">
            {recentRuns.map((run, index) => {
              const problem = problems.find((item) => item.id === run.problemId);
              return (
                <li key={`${run.completedAt}-${index}`} className="flex flex-wrap items-center gap-2 px-2 py-1.5 font-mono text-[10px]">
                  {problem ? <Link href={`/problems/${problem.slug}`} className="flex-1 font-bold hover:underline">{problem.title}</Link> : <span className="flex-1">{run.problemId}</span>}
                  <span>{run.language}</span><span>{run.passed}/{run.total} tests</span><span>{run.durationMs} ms</span>
                  <span className={`border-2 border-ink px-1 font-bold ${run.success ? 'bg-mint' : 'bg-pink'}`}>{run.success ? 'Passed' : 'Failed'}</span>
                </li>
              );
            })}
          </ul>
        ) : <p className="mt-3 text-sm text-ink-soft">{ready ? 'Run tests on a question to see your activity here.' : 'Loading activity…'}</p>}
      </section>

      <section className="border-[3px] border-ink bg-card p-4">
        <div className="mb-2 flex items-center justify-between gap-2 border-b-[3px] border-ink pb-1.5">
          <h2 className="font-display text-xl font-bold">Recent questions</h2>
          <Link href="/profile/progress" className="font-mono text-[10px] underline">Full progress</Link>
        </div>
        {ready && recentProblems.length ? (
          <ul className="divide-y-2 divide-ink/15">
            {recentProblems.map(({ problem, entry }) => problem && (
              <li key={problem.id}>
                <Link href={`/problems/${problem.slug}`} className="flex items-center justify-between gap-2 py-2 hover:bg-yellow/30">
                  <span className="font-display font-bold">{problem.title}</span>
                  <span className={`border-2 border-ink px-1 font-mono text-[10px] uppercase ${entry.status === 'solved' ? 'bg-mint' : 'bg-pink'}`}>{entry.status}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-ink-soft">{ready ? 'No questions opened yet.' : 'Loading questions…'}</p>}
      </section>
    </div>
  );
}
