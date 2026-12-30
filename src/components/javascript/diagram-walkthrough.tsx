'use client';

import { useMemo, useState } from 'react';
import { panelButton } from './exercise-panel';

/** A conceptual walkthrough of the authored diagram, not a live engine trace. */
export function DiagramWalkthrough({ diagram }: { diagram: string }) {
  const steps = useMemo(() => diagram.split(/\n| → /).map((s) => s.trim()).filter(Boolean), [diagram]);
  const [step, setStep] = useState(0);
  return <div className="space-y-2 border-2 border-ink bg-paper p-3">
    <p className="font-mono text-xs uppercase">Concept walkthrough · {step + 1} / {steps.length}</p>
    <pre className="whitespace-pre-wrap text-sm">{diagram}</pre>
    <div aria-live="polite" className="border-l-[3px] border-ink pl-3 font-mono text-sm">{steps[step]}</div>
    <div className="flex gap-2">
      <button className={panelButton} disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
      <button className={panelButton} disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next</button>
    </div>
  </div>;
}
