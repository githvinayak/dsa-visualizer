import Link from 'next/link';
import { problems, getCatalogStats } from '@/lib/problems/registry';
import { DashboardStats, RecentProblems } from '@/components/dashboard/dashboard-stats';
import { ResumeButton } from '@/components/dashboard/resume-button';
import { CurriculumOverview } from '@/components/curriculum/curriculum-overview';
import { FeaturedPreview } from '@/components/dashboard/featured-preview';

export default function HomePage() {
  const stats = getCatalogStats();
  const firstProblem = problems[0];

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(420px,520px)]">
        <div className="flex flex-col justify-between gap-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 border-[3px] border-ink bg-card px-2 py-1 shadow-brutal-xs">
              <span className="inline-block h-2.5 w-2.5 bg-blue" aria-hidden />
              <span className="font-mono text-2xs font-bold uppercase tracking-[0.14em]">
                8-week pattern-wise DSA plan · {stats.total} questions
              </span>
            </div>
            <h1 className="font-display text-[clamp(2.4rem,7vw,5.2rem)] font-bold uppercase leading-[0.86] tracking-[-0.03em]">
              Learn DSA
              <br />
              in the order
              <br />
              that works.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-snug text-ink-soft">
              Follow the 17 patterns from the plan, one question at a time. Attempt each question first. Take hints when
              you need them. Open the solution after you try. Then step through your own code.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href={firstProblem ? `/problems/${firstProblem.slug}` : '/problems'}
                className="btn btn-primary min-h-[52px] px-5 text-base shadow-brutal-lg"
              >
                Start Pattern 1 · Two Sum <span aria-hidden>→</span>
              </Link>
              <ResumeButton />
              <Link href="/guide" className="btn min-h-[52px] px-4 text-sm">
                Study plan
              </Link>
            </div>
            <p className="mt-2 font-mono text-[10px] text-ink-faint">Google sign-in · progress follows your account</p>
          </div>

          <DashboardStats />
        </div>

        <div className="flex flex-col gap-3">
          <FeaturedPreview />
          <RecentProblems />
        </div>
      </section>

      <CurriculumOverview />
    </div>
  );
}
