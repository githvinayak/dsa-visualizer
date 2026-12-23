'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Language, Problem } from '@/lib/problems/types';
import { LANGUAGE_LABELS } from '@/lib/problems/types';
import { buildReference } from '@/lib/trace/reference';
import type { Neighbours } from '@/lib/problems/registry';
import { DifficultyBadge } from '@/components/ui/difficulty-badge';
import { BookmarkButton } from '@/components/ui/bookmark-button';
import { useProgress } from '@/lib/progress/progress-context';
import { addDaysISO, daysBetweenISO, todayISO } from '@/lib/progress/types';
import { REVISION_STEPS } from '@/lib/curriculum';

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="group border-t-2 border-ink">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-2 font-display text-sm font-bold hover:text-blue">
        {title}
        <span className="font-mono text-xs transition-transform group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="pb-3 text-sm leading-relaxed text-ink-soft">{children}</div>
    </details>
  );
}

function hasRealReference(problem: Problem, language: Language): boolean {
  const source = buildReference(problem.reference[language]).source.trim();
  return Boolean(source) && !source.includes('No reference trace') && !source.includes('No reference implementation');
}

export function ProblemPanel({
  problem,
  neighbours,
  language,
  solved,
  solutionShown,
  onShowSolution,
  onHideSolution,
  onClose,
  onHint,
  onSolution,
}: {
  problem: Problem;
  neighbours: Neighbours;
  language: Language;
  solved: boolean;
  solutionShown: boolean;
  onShowSolution: () => void;
  onHideSolution: () => void;
  onClose?: () => void;
  onHint?: () => void;
  onSolution?: () => void;
}) {
  const { state, isReviewed, toggleReview, ready } = useProgress();
  const [hintsShown, setHintsShown] = useState(0);

  const hints =
    problem.hints.length > 0
      ? problem.hints
      : [
          `Brute force first: ${problem.learning.bruteForce}`,
          `Key observation: ${problem.learning.intuition}`,
          `Optimized approach: ${problem.learning.optimized}`,
        ];

  const pattern = neighbours.pattern;
  const patternTotal = pattern?.problems.length ?? 0;
  const position = neighbours.position ?? problem.patternPosition;
  const solvedAt = state.progress[problem.id]?.solvedAt;
  const solvedDay = solvedAt ? todayISO(new Date(solvedAt)) : null;
  const solutionOpen = solved || solutionShown;
  const referenceReady = hasRealReference(problem, language);

  return (
    <aside aria-label="Problem details" className="flex min-h-0 flex-col border-[3px] border-ink bg-card">
      <header className="border-b-[3px] border-ink bg-paper/70 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="chip bg-yellow text-[9px]">
            Pattern {String(problem.patternNumber ?? '?').padStart(2, '0')} · {problem.patternTitle ?? 'Plan'}
          </span>
          <div className="flex items-center gap-1.5">
            <BookmarkButton problemId={problem.id} compact />
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="hidden h-8 w-8 items-center justify-center border-2 border-ink bg-card font-mono text-sm hover:bg-yellow xl:flex"
                aria-label="Collapse problem panel"
              >
                «
              </button>
            ) : null}
          </div>
        </div>
        <h1 className="font-display text-xl font-bold leading-tight">{problem.title}</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-ink-soft">
          {position && patternTotal ? (
            <span>
              Question {position} of {patternTotal} in this pattern
            </span>
          ) : null}
          <DifficultyBadge difficulty={problem.difficulty} size="sm" />
          {solved ? (
            <span className="border-2 border-ink bg-mint px-1 text-[9px] font-bold uppercase">solved</span>
          ) : null}
        </div>
        <p className="mt-1 text-sm text-ink-soft">{problem.summary}</p>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        <p className="text-sm leading-relaxed">{problem.description}</p>

        <dl className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
          <div className="border-2 border-ink bg-paper/60 px-1.5 py-1">
            <dt className="text-ink-faint">Input</dt>
            <dd className="leading-snug">{problem.inputFormat}</dd>
          </div>
          <div className="border-2 border-ink bg-paper/60 px-1.5 py-1">
            <dt className="text-ink-faint">Output</dt>
            <dd className="leading-snug">{problem.outputFormat}</dd>
          </div>
        </dl>

        {problem.examples.length > 0 ? (
          <div className="mt-3">
            <h2 className="label-mono mb-1">Examples</h2>
            <div className="flex flex-col gap-1.5">
              {problem.examples.map((example, i) => (
                <div key={i} className="border-2 border-ink bg-paper/50 px-2 py-1.5 font-mono text-[10px]">
                  <div className="flex gap-2">
                    <span className="w-10 shrink-0 text-ink-faint">in</span>
                    <code className="break-all">{example.input}</code>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-10 shrink-0 text-ink-faint">out</span>
                    <code className="font-bold">{example.output}</code>
                  </div>
                  {example.explanation ? (
                    <p className="mt-1 text-[10px] leading-snug text-ink-soft">{example.explanation}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <Accordion title="Constraints" defaultOpen={false}>
          {problem.constraints.length > 0 ? (
            <ul className="list-inside list-disc font-mono text-[11px]">
              {problem.constraints.map((constraint) => (
                <li key={constraint}>{constraint}</li>
              ))}
            </ul>
          ) : (
            <p>No extra constraints were recorded for this problem.</p>
          )}
        </Accordion>

        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={onHint} className="btn btn-quiet min-h-[36px] px-2 text-xs">
            Hint
          </button>
          <button
            type="button"
            onClick={onSolution}
            disabled={!solved}
            className="btn btn-quiet min-h-[36px] px-2 text-xs disabled:opacity-40"
            title={solved ? 'Open the solution explanation' : 'Solve the question first'}
          >
            Solution explanation
          </button>
        </div>

        <section className="hidden border-t-2 border-ink py-2">
          <h2 className="font-display text-sm font-bold">Think first</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Read the statement and try your own approach in the editor. Spend about 25–40 minutes before you ask for a
            hint. Write the brute force first, then look for the repeated work.
          </p>
          <div className="mt-2 flex flex-col gap-1.5">
            {hints.slice(0, hintsShown).map((hint, i) => (
              <p key={i} className="border-l-2 border-blue pl-2 text-sm">
                <span className="font-mono text-[10px] font-bold text-blue">HINT {i + 1} </span>
                {hint}
              </p>
            ))}
            {hintsShown < hints.length ? (
              <button
                type="button"
                onClick={() => setHintsShown((n) => n + 1)}
                className="btn btn-quiet min-h-[36px] self-start px-2 text-xs"
              >
                Reveal hint {hintsShown + 1} of {hints.length}
              </button>
            ) : (
              <button type="button" onClick={() => setHintsShown(0)} className="self-start font-mono text-[10px] underline">
                Hide hints
              </button>
            )}
          </div>
        </section>

        <section className="hidden border-t-2 border-ink py-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold">Solution and explanation</h2>
            {solved ? (
              <span className="border-2 border-ink bg-mint px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                unlocked
              </span>
            ) : null}
          </div>
          {!solutionOpen ? (
            <>
              <p className="mt-1 text-sm text-ink-soft">
                The optimal approach, code, complexity and line-by-line explanation stay closed until you solve the
                question or choose to open them.
              </p>
              <button type="button" onClick={onShowSolution} className="btn btn-quiet mt-2 min-h-[38px] px-2.5 text-xs">
                Show optimal solution
              </button>
            </>
          ) : (
            <div className="mt-2 flex flex-col gap-2">
              {!solved && onHideSolution ? (
                <button type="button" onClick={onHideSolution} className="self-start font-mono text-[10px] underline">
                  Hide solution again
                </button>
              ) : null}

              <div>
                <h3 className="label-mono mb-1">Optimal approach</h3>
                <p className="text-sm">{problem.learning.optimized}</p>
              </div>

              <div>
                <h3 className="label-mono mb-1">Why it works</h3>
                <p className="text-sm">{problem.learning.intuition}</p>
              </div>

              <div>
                <h3 className="label-mono mb-1">Line by line</h3>
                <ol className="ml-4 list-decimal space-y-1 text-sm">
                  {problem.learning.walkthrough.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="label-mono mb-1">Optimal solution · {LANGUAGE_LABELS[language]}</h3>
                {referenceReady ? (
                  <pre className="max-h-56 overflow-auto border-2 border-ink bg-ink p-2 font-mono text-[10px] leading-relaxed text-paper">
                    {buildReference(problem.reference[language]).source}
                  </pre>
                ) : (
                  <p className="border-2 border-dashed border-ink/40 bg-paper/50 px-2 py-1.5 font-mono text-[10px] text-ink-soft">
                    A written optimal approach is shown above. There is no reference {LANGUAGE_LABELS[language]} file
                    for this question yet, so the starter editor shows only the function signature.
                  </p>
                )}
              </div>

              <div>
                <h3 className="label-mono mb-1">Complexity</h3>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                  <div className="border-2 border-ink bg-orange/40 px-2 py-1">
                    <div className="text-ink-soft">Brute force · time</div>
                    <div className="font-bold">
                      {problem.learning.bruteTimeComplexity ?? 'Not recorded'}
                      {problem.learning.bruteComplexityEstimated ? ' (estimate)' : ''}
                    </div>
                  </div>
                  <div className="border-2 border-ink bg-orange/40 px-2 py-1">
                    <div className="text-ink-soft">Brute force · space</div>
                    <div className="font-bold">
                      {problem.learning.bruteSpaceComplexity ?? 'Not recorded'}
                      {problem.learning.bruteComplexityEstimated ? ' (estimate)' : ''}
                    </div>
                  </div>
                  <div className="border-2 border-ink bg-mint/60 px-2 py-1">
                    <div className="text-ink-soft">Optimized · time</div>
                    <div className="font-bold">{problem.learning.timeComplexity}</div>
                  </div>
                  <div className="border-2 border-ink bg-mint/60 px-2 py-1">
                    <div className="text-ink-soft">Optimized · space</div>
                    <div className="font-bold">{problem.learning.spaceComplexity}</div>
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-ink-soft">
                  Brute-force values are for the simple brute-force method of this question. A value marked
                  "estimate" depends on the input or on the brute-force variant. Optimized values are the target for
                  this question. Run timings are measurements, not a proof of complexity.
                </p>
              </div>

              <div>
                <h3 className="label-mono mb-1">Brute force vs optimized</h3>
                <p className="text-sm">
                  <span className="chip bg-orange text-[9px]">brute force</span> {problem.learning.bruteForce}
                </p>
                <p className="mt-1 text-sm">
                  <span className="chip bg-mint text-[9px]">optimized</span> {problem.learning.optimized}
                </p>
              </div>

              {problem.learning.edgeCases.length > 0 ? (
                <div>
                  <h3 className="label-mono mb-1">Edge cases</h3>
                  <ul className="list-inside list-disc text-sm">
                    {problem.learning.edgeCases.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {problem.learning.commonMistakes.length > 0 ? (
                <div>
                  <h3 className="label-mono mb-1">Common mistakes</h3>
                  <ul className="list-inside list-disc text-sm">
                    {problem.learning.commonMistakes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </section>

        {ready && solvedDay ? (
          <section className="border-t-2 border-ink py-2">
            <h2 className="font-display text-sm font-bold">Revision plan</h2>
            <p className="mt-0.5 text-[11px] text-ink-soft">
              Solved on {solvedDay}. Tick each review after you do it.
            </p>
            <ul className="mt-1.5 flex flex-col gap-1">
              {REVISION_STEPS.map((step) => {
                const due = addDaysISO(solvedDay, step.day);
                const done = isReviewed(problem.id, step.day);
                const until = daysBetweenISO(todayISO(), due);
                return (
                  <li key={step.day}>
                    <label className="flex cursor-pointer items-center gap-2 text-[12px]">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleReview(problem.id, step.day)}
                        className="h-3.5 w-3.5 accent-blue"
                      />
                      <span className="font-mono text-[10px] font-bold">{step.label}</span>
                      <span className="flex-1">{step.task}</span>
                      <span className="font-mono text-[9px] text-ink-faint">
                        {done ? 'done' : until > 0 ? `in ${until} d` : until === 0 ? 'due today' : 'due'}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>

      <footer className="flex border-t-[3px] border-ink">
        {neighbours.prev ? (
          <Link
            href={`/problems/${neighbours.prev.slug}`}
            className="flex min-h-[48px] flex-1 flex-col justify-center border-r-2 border-ink px-2 hover:bg-yellow/40"
            title={neighbours.prevSlice}
          >
            <span className="font-mono text-[9px] uppercase tracking-wide text-ink-faint">‹ Previous</span>
            <span className="truncate font-mono text-[10px] font-bold">{neighbours.prev.title}</span>
          </Link>
        ) : null}
        {neighbours.next ? (
          <Link
            href={`/problems/${neighbours.next.slug}`}
            className="flex min-h-[48px] flex-1 flex-col items-end justify-center px-2 text-right hover:bg-yellow/40"
            title={neighbours.nextSlice}
          >
            <span className="font-mono text-[9px] uppercase tracking-wide text-ink-faint">Next ›</span>
            <span className="truncate font-mono text-[10px] font-bold">{neighbours.next.title}</span>
          </Link>
        ) : null}
      </footer>
    </aside>
  );
}
