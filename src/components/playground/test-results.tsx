'use client';

import type { RunResponse } from '@/lib/execution/contracts';

const STATUS_STYLE: Record<string, string> = {
  passed: 'bg-mint',
  failed: 'bg-orange',
  error: 'bg-pink',
  timeout: 'bg-pink',
  unsupported: 'bg-yellow',
};

export function TestResults({ response, running }: { response: RunResponse | null; running: boolean }) {
  if (running) {
    return (
      <div className="border-[3px] border-ink bg-card p-3">
        <p className="flex items-center gap-2 font-mono text-xs">
          <span className="inline-block h-2.5 w-2.5 animate-pulse-ring bg-blue" aria-hidden />
          Running tests in the sandbox…
        </p>
      </div>
    );
  }
  if (!response) return null;

  return (
    <div className="flex flex-col gap-2 border-[3px] border-ink bg-card p-3" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`border-2 border-ink px-2 py-0.5 font-mono text-2xs font-bold uppercase ${STATUS_STYLE[response.status] ?? 'bg-paper'}`}>
          {response.status}
        </span>
        <span className="font-mono text-2xs text-ink-soft">
          {`${response.passed}/${response.total} passed`}
        </span>
      </div>
      <p className="font-mono text-xs leading-snug">{response.summary}</p>

      {response.results.length > 0 ? (
        <ul className="flex flex-col divide-y-2 divide-ink/15 border-2 border-ink">
          {response.results.map((result, i) => (
            <li key={`${result.name}-${i}`} className="flex flex-col gap-1 bg-paper/40 px-2 py-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
                  <span aria-hidden>{result.status === 'passed' ? '✓' : result.status === 'failed' ? '✕' : '!'}</span>
                  {result.name}
                  {result.hidden ? <span className="chip !px-1 !py-0 text-[8px]">hidden</span> : null}
                </span>
                <span className={`px-1 font-mono text-[9px] font-bold uppercase ${STATUS_STYLE[result.status] ?? ''}`}>
                  {result.status}
                </span>
              </div>
              {result.args !== undefined ? (
                <div className="font-mono text-[10px] text-ink-soft">
                  input: {JSON.stringify(result.args)}
                </div>
              ) : null}
              {result.status === 'failed' && !result.hidden ? (
                <div className="grid gap-1 font-mono text-[10px] sm:grid-cols-2">
                  <span className="truncate">expected: {result.expected}</span>
                  <span className="truncate">actual: {result.actual}</span>
                </div>
              ) : null}
              {result.error ? (
                <pre className="overflow-x-auto whitespace-pre-wrap break-words border-l-2 border-orange pl-2 font-mono text-[10px] text-ink-soft">
                  {result.error}
                </pre>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {response.logs.length > 0 ? (
        <details className="border-t-2 border-ink/20 pt-1">
          <summary className="cursor-pointer font-mono text-[10px] font-bold uppercase">Console output ({response.logs.length})</summary>
          <pre className="mt-1 max-h-40 overflow-auto border-2 border-ink bg-ink p-2 font-mono text-[10px] leading-relaxed text-paper">
            {response.logs.join('\n')}
          </pre>
        </details>
      ) : null}
    </div>
  );
}
