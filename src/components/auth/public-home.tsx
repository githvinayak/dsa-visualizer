import { FeaturedPreview } from '@/components/dashboard/featured-preview';
import { ThemeToggle } from '@/components/layout/theme-toggle';

const FEATURES = [
  { title: 'Guided study plan', description: 'Work through DSA patterns in a structured eight week plan.' },
  { title: 'Interactive visualizations', description: 'Step through algorithm states and see how the data changes.' },
  { title: 'Code and test', description: 'Write JavaScript, run tests and inspect execution with the debugger.' },
  { title: 'Track your progress', description: 'Save solutions, bookmark questions and review your study statistics.' },
];

export function PublicHome({ action, total, patternTitles, visualized }: {
  action: React.ReactNode; total: number; patternTitles: string[]; visualized: number;
}) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-paper/95 backdrop-blur-[2px]">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a href="/" aria-label="DSA Lab home" className="border-[3px] border-ink bg-ink px-3 py-1.5 font-mono text-lg font-bold text-paper shadow-brutal-yellow">
            DSA<span className="text-yellow">/</span>LAB
          </a>
          <nav aria-label="Home navigation" className="order-3 flex w-full flex-wrap gap-1.5 md:order-none md:w-auto">
            {[
              ['#main', 'Home'], ['#plan', 'Plan'], ['#study-plan', 'Study plan'],
            ].map(([href, label]) => (
              <a key={href} href={href} className={`border-[3px] border-ink px-3 py-1.5 font-display text-sm font-bold ${label === 'Home' ? 'bg-yellow' : 'bg-card hover:bg-yellow/40'}`}>{label}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2"><ThemeToggle />{action}</div>
        </div>
      </header>
      <main id="main" className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(420px,520px)]">
          <div className="flex flex-col justify-between gap-5">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 border-[3px] border-ink bg-card px-2 py-1 shadow-brutal-xs">
                <span className="inline-block h-2.5 w-2.5 bg-blue" aria-hidden />
                <span className="font-mono text-2xs font-bold uppercase tracking-[0.14em]">8-week pattern-wise DSA plan · {total} questions</span>
              </div>
              <h1 className="font-display text-[clamp(2.4rem,7vw,5.2rem)] font-bold uppercase leading-[0.86] tracking-[-0.03em]">
                Learn DSA<br />in the order<br />that works.
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-snug text-ink-soft">
                Follow the {patternTitles.length} patterns from the plan, one question at a time. Take hints when you need them and step through your own code.
              </p>
              <a href="#features" className="btn btn-primary mt-5 min-h-[52px] px-5 text-base shadow-brutal-lg">Explore features ↓</a>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Questions', value: total, tone: 'bg-mint' },
                { label: 'Patterns', value: patternTitles.length, tone: 'bg-yellow' },
                { label: 'Visualizations', value: visualized, tone: 'bg-pink' },
              ].map((item) => (
                <div key={item.label} className={`border-[3px] border-ink px-3 py-2 shadow-brutal-xs ${item.tone}`}>
                  <div className="font-display text-3xl font-bold leading-none">{item.value}</div>
                  <div className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em]">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
          <FeaturedPreview publicPreview />
        </section>
        <section id="plan" className="scroll-mt-24">
          <h2 className="mb-3 border-b-[3px] border-ink pb-2 font-display text-2xl font-bold">Plan overview</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {patternTitles.map((title, index) => (
              <div key={title} className="border-2 border-ink bg-card px-3 py-2 font-display text-sm font-bold">
                <span className="mr-2 font-mono text-xs text-ink-faint">{String(index + 1).padStart(2, '0')}</span>{title}
              </div>
            ))}
          </div>
        </section>
        <section id="study-plan" className="scroll-mt-24">
          <h2 id="features" className="mb-3 border-b-[3px] border-ink pb-2 font-display text-2xl font-bold">Study plan features</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="border-[3px] border-ink bg-card p-4 shadow-brutal-xs">
                <h3 className="font-display text-lg font-bold">{feature.title}</h3>
                <p className="mt-1 text-sm text-ink-soft">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
