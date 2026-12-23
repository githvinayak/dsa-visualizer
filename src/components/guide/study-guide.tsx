'use client';

import Link from 'next/link';
import { curriculum } from '@/lib/problems/registry';
import {
  DAILY_STUDY,
  MASTERY_SKILLS,
  REVISION_STEPS,
  WORKING_RULES,
} from '@/lib/curriculum';
import { useProgress } from '@/lib/progress/progress-context';

export function StudyGuide() {
  const { isMasteryChecked, toggleMastery, ready } = useProgress();

  return (
    <div className="flex flex-col gap-4">
      <header className="border-[3px] border-ink bg-card p-4 shadow-brutal">
        <p className="label-mono mb-1">Study method · from the 8-week plan</p>
        <h1 className="font-display text-4xl font-bold uppercase leading-none sm:text-5xl">How to study</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          The pattern order is fixed. The week schedule below is a pacing guide only. Use it to plan your week, not to
          reorder the curriculum.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border-[3px] border-ink bg-card">
          <h2 className="border-b-[3px] border-ink bg-yellow/70 px-3 py-2 font-display text-lg font-bold">
            Daily study structure
          </h2>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-ink text-left font-mono text-[10px] uppercase tracking-wide">
                <th className="px-3 py-1.5">Activity</th>
                <th className="px-3 py-1.5 text-right">Time</th>
              </tr>
            </thead>
            <tbody>
              {DAILY_STUDY.map((item) => (
                <tr key={item.activity} className="border-b-2 border-ink/10 last:border-b-0">
                  <td className="px-3 py-2">{item.activity}</td>
                  <td className="px-3 py-2 text-right font-mono text-[11px] font-bold">{item.minutes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="border-[3px] border-ink bg-card">
          <h2 className="border-b-[3px] border-ink bg-mint/70 px-3 py-2 font-display text-lg font-bold">Working rules</h2>
          <ul className="list-inside list-disc space-y-1.5 p-3 text-sm">
            {WORKING_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>

        <section className="border-[3px] border-ink bg-card">
          <h2 className="border-b-[3px] border-ink bg-pink/60 px-3 py-2 font-display text-lg font-bold">
            Revision schedule
          </h2>
          <p className="px-3 pt-2 text-sm text-ink-soft">
            After you solve a question, it returns on these days. Tick each review in the problem panel when you finish
            it. Reviews reuse the same question bank; no new questions are added.
          </p>
          <ol className="grid gap-px bg-ink p-0 sm:grid-cols-5">
            {REVISION_STEPS.map((step) => (
              <li key={step.day} className="bg-card p-3">
                <p className="font-mono text-[10px] font-bold uppercase text-ink-faint">{step.label}</p>
                <p className="mt-1 text-sm font-medium leading-snug">{step.task}</p>
              </li>
            ))}
          </ol>
          <p className="px-3 py-2 font-mono text-[10px] text-ink-faint">
            Day 0 is the day you first solve the question. The other days count from that date.
          </p>
        </section>

        <section className="border-[3px] border-ink bg-card">
          <h2 className="border-b-[3px] border-ink bg-paper/70 px-3 py-2 font-display text-lg font-bold">
            Eight-week schedule
          </h2>
          <ul className="divide-y-2 divide-ink/10">
            {[
              ['Week 1', 'Arrays & Hashing; Two Pointers'],
              ['Week 2', 'Sliding Window; Prefix Sum & Difference Array; Binary Search'],
              ['Week 3', 'Sorting & Intervals; Stack & Monotonic Stack; Linked Lists'],
              ['Week 4', 'Recursion & Backtracking'],
              ['Week 5', 'Trees & BST; Heap / Priority Queue'],
              ['Week 6', 'Graphs'],
              ['Week 7', 'Greedy; Dynamic Programming foundations'],
              ['Week 8', 'Advanced Dynamic Programming; Trie & Bit Manipulation; Array Manipulation; String Manipulation; mixed assessment'],
            ].map(([week, items]) => (
              <li key={week} className="flex gap-3 px-3 py-1.5 text-sm">
                <span className="w-14 shrink-0 font-mono text-[10px] font-bold uppercase text-ink-faint">{week}</span>
                <span>{items}</span>
              </li>
            ))}
          </ul>
          <p className="border-t-2 border-ink/10 px-3 py-2 font-mono text-[10px] text-ink-faint">
            The mixed assessment uses only questions that are already in the plan.
          </p>
        </section>
      </div>

      <section className="border-[3px] border-ink bg-card">
        <div className="border-b-[3px] border-ink bg-ink px-3 py-2 text-paper">
          <h2 className="font-display text-lg font-bold">Pattern mastery checklist</h2>
          <p className="mt-0.5 font-mono text-[10px] text-paper/70">
            Tick a skill only when you can do it without help. Solving every question does not tick these for you.
          </p>
        </div>
        {!ready ? (
          <p className="p-3 font-mono text-xs text-ink-faint">Loading your checklist…</p>
        ) : (
          <details className="group border-b-2 border-ink/10 last:border-b-0" open={false}>
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 px-3 py-2 font-display text-sm font-bold hover:bg-yellow/30">
              <span>Pattern checklist · open a pattern</span>
              <span className="font-mono text-[10px] font-normal text-ink-faint">
                {curriculum.length} patterns
              </span>
            </summary>
            <div className="flex flex-col gap-3 border-t-2 border-ink/10 p-3">
              {curriculum.map((pattern) => {
                const done = MASTERY_SKILLS.filter((skill) => isMasteryChecked(pattern.id, skill.id)).length;
                return (
                  <div key={pattern.id} className="border-2 border-ink bg-paper/40 p-2">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold">
                        P{String(pattern.number).padStart(2, '0')} · {pattern.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-ink-soft">
                          {done}/{MASTERY_SKILLS.length} skills
                        </span>
                        <Link href={`/problems?pattern=${pattern.id}`} className="font-mono text-[10px] underline">
                          Questions →
                        </Link>
                      </div>
                    </div>
                    <ul className="flex flex-col gap-1">
                      {MASTERY_SKILLS.map((skill) => (
                        <li key={skill.id}>
                          <label className="flex cursor-pointer items-start gap-2 text-[13px] leading-snug">
                            <input
                              type="checkbox"
                              checked={isMasteryChecked(pattern.id, skill.id)}
                              onChange={() => toggleMastery(pattern.id, skill.id)}
                              className="mt-1 h-3.5 w-3.5 accent-blue"
                            />
                            <span>{skill.label}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </details>
        )}
      </section>
    </div>
  );
}
