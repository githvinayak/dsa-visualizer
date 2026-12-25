import { FeaturedPreview } from '@/components/dashboard/featured-preview';

const FEATURES = [
  { title: 'Guided study plan', description: 'Work through DSA patterns in a structured eight week plan.' },
  { title: 'Interactive visualizations', description: 'Step through algorithm states and see how the data changes.' },
  { title: 'Code and test', description: 'Write JavaScript in the editor, run tests and inspect execution with the debugger.' },
  { title: 'Track your progress', description: 'Save solutions, bookmark questions and review your study statistics.' },
];

export function PublicLanding({ action }: { action: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
      <header className="border-b-[3px] border-ink pb-3">
        <span className="inline-flex border-[3px] border-ink bg-ink px-3 py-1.5 font-mono text-lg font-bold text-paper shadow-brutal-yellow">DSA<span className="text-yellow">/</span>LAB</span>
      </header>
      <section className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <p className="label-mono mb-3">Interactive DSA learning</p>
          <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-bold uppercase leading-[0.95]">See algorithms run.</h1>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">Explore patterns, step through code and keep track of the questions you solve.</p>
          <p className="mt-4 inline-flex items-baseline gap-2 border-[3px] border-ink bg-yellow px-3 py-2 shadow-brutal-xs">
            <strong className="font-display text-2xl">₹499</strong><span className="font-mono text-xs font-bold">one-time access</span>
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">{action}</div>
        </div>
        <FeaturedPreview publicPreview />
      </section>
      <section aria-label="Features">
        <h2 className="mb-3 border-b-[3px] border-ink pb-2 font-display text-2xl font-bold">What’s inside</h2>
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
  );
}
