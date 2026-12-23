'use client';

import { useMemo } from 'react';
import type { DebugStep, DebugVariable } from '@/lib/debug/types';

/**
 * Generic execution visualizer. It shows the real local values recorded by the
 * JavaScript debugger at the selected step. Arrays, strings and matrices are
 * drawn as cells; other values stay as text. Nothing here is pre-computed from
 * a reference solution: the data comes from running the learner's own code.
 */

type Primitive = string | number | boolean | null;

type Display =
  | { kind: 'row'; items: Primitive[] }
  | { kind: 'matrix'; rows: Primitive[][] }
  | { kind: 'string'; chars: string[] }
  | { kind: 'map'; pairs: string[] }
  | { kind: 'set'; items: string[] }
  | { kind: 'text'; text: string };

const isPrimitive = (value: unknown): value is Primitive =>
  value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';

/** Split "a, b, c" only at commas outside brackets and quotes. */
function splitTopLevel(text: string): string[] {
  const items: string[] = [];
  let depth = 0;
  let inString = false;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"' && text[i - 1] !== '\\') inString = !inString;
    else if (!inString && (char === '[' || char === '{' || char === '(')) depth += 1;
    else if (!inString && (char === ']' || char === '}' || char === ')')) depth -= 1;
    else if (!inString && depth === 0 && char === ',' && text[i + 1] === ' ') {
      items.push(text.slice(start, i));
      i += 1;
      start = i + 1;
    }
  }
  items.push(text.slice(start));
  return items;
}

function parseDisplay(raw: string): Display {
  if (raw.startsWith('"') && raw.endsWith('"')) {
    try {
      const text = JSON.parse(raw) as string;
      if (text.length > 0 && text.length <= 80) return { kind: 'string', chars: [...text] };
      return { kind: 'text', text: raw };
    } catch {
      /* fall through */
    }
  }
  if (raw.startsWith('[') && raw.endsWith(']')) {
    try {
      const value: unknown = JSON.parse(raw);
      if (Array.isArray(value)) {
        if (value.length > 0 && value.every((item) => Array.isArray(item) && item.every(isPrimitive))) {
          return { kind: 'matrix', rows: value as Primitive[][] };
        }
        if (value.every(isPrimitive)) return { kind: 'row', items: value as Primitive[] };
      }
    } catch {
      if (raw.includes('…')) return { kind: 'text', text: raw };
    }
  }
  if (raw.startsWith('Map{') && raw.endsWith('}')) {
    const inner = raw.slice(4, -1).trim();
    return { kind: 'map', pairs: inner ? splitTopLevel(inner) : [] };
  }
  if (raw.startsWith('Set{') && raw.endsWith('}')) {
    const inner = raw.slice(4, -1).trim();
    return { kind: 'set', items: inner ? splitTopLevel(inner) : [] };
  }
  return { kind: 'text', text: raw };
}

function Cell({ value, changed, index }: { value: Primitive; changed: boolean; index?: number }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div
        className={`flex h-8 min-w-8 items-center justify-center border-2 border-ink px-1.5 font-mono text-[11px] font-bold transition-colors ${
          changed ? 'bg-yellow shadow-brutal-sm' : 'bg-card'
        }`}
      >
        {value === null ? 'null' : String(value)}
      </div>
      {index !== undefined ? <span className="font-mono text-[9px] text-ink-faint">{index}</span> : null}
    </div>
  );
}

function ValueView({ variable, previous }: { variable: DebugVariable; previous?: DebugVariable }) {
  const display = useMemo(() => parseDisplay(variable.value), [variable.value]);
  const previousDisplay = useMemo(
    () => (previous ? parseDisplay(previous.value) : null),
    [previous],
  );
  const wholeChanged = previous ? previous.value !== variable.value : false;

  let body: React.ReactNode;
  switch (display.kind) {
    case 'row':
      body = (
        <div className="flex flex-wrap gap-1.5">
          {display.items.map((item, i) => {
            const before = previousDisplay?.kind === 'row' ? previousDisplay.items[i] : undefined;
            return (
              <Cell
                key={i}
                value={item}
                index={i}
                changed={wholeChanged && JSON.stringify(before) !== JSON.stringify(item)}
              />
            );
          })}
        </div>
      );
      break;
    case 'matrix':
      body = (
        <div className="flex flex-col gap-1.5 overflow-x-auto">
          {display.rows.map((row, r) => (
            <div key={r} className="flex gap-1.5">
              {row.map((item, c) => {
                const before =
                  previousDisplay?.kind === 'matrix' ? previousDisplay.rows[r]?.[c] : undefined;
                return (
                  <Cell
                    key={c}
                    value={item}
                    changed={wholeChanged && JSON.stringify(before) !== JSON.stringify(item)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      );
      break;
    case 'string':
      body = (
        <div className="flex flex-wrap gap-1">
          {display.chars.map((char, i) => {
            const before = previousDisplay?.kind === 'string' ? previousDisplay.chars[i] : undefined;
            const changed = wholeChanged && before !== char;
            return (
              <div
                key={i}
                className={`flex h-8 w-8 items-center justify-center border-2 border-ink font-mono text-[11px] font-bold ${
                  changed ? 'bg-yellow' : 'bg-card'
                }`}
              >
                {char === ' ' ? '␣' : char}
              </div>
            );
          })}
        </div>
      );
      break;
    case 'map':
    case 'set': {
      const items = display.kind === 'map' ? display.pairs : display.items;
      body = (
        <div className="flex flex-wrap gap-1.5">
          {items.length === 0 ? (
            <span className="chip bg-card text-ink-faint">empty</span>
          ) : (
            items.map((item, i) => (
              <span key={i} className={`chip ${wholeChanged ? 'bg-yellow' : 'bg-mint'} font-mono text-[10px]`}>
                {item}
              </span>
            ))
          )}
        </div>
      );
      break;
    }
    default:
      body = (
        <span
          className={`inline-block break-all border-2 border-ink px-1.5 py-0.5 font-mono text-[11px] font-bold ${
            wholeChanged ? 'bg-yellow' : 'bg-card'
          }`}
        >
          {display.text}
        </span>
      );
  }

  return (
    <div className="border-2 border-ink bg-paper/40 p-2">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink-soft">
          {variable.name}
        </span>
        {wholeChanged && previous ? (
          <span className="font-mono text-[9px] text-ink-faint">changed</span>
        ) : null}
      </div>
      {body}
    </div>
  );
}

export function ExecutionView({
  session,
  index,
  code,
}: {
  session: { steps: DebugStep[]; logs: string[] } | null;
  index: number;
  code: string;
}) {
  const step = session?.steps[index];
  if (!step) {
    return (
      <div className="flex min-h-[160px] items-center justify-center border-[3px] border-dashed border-ink/30 bg-card/60 p-6 text-center">
        <p className="max-w-sm font-mono text-sm text-ink-soft">
          No execution steps to draw. Write your solution in the code panel and run it.
        </p>
      </div>
    );
  }

  const lines = code.split('\n');
  const previous = index > 0 ? session?.steps[index - 1] : undefined;
  const previousGlobals = previous?.globals ?? null;
  const loops = step.loops;

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto border-[3px] border-ink bg-ink text-paper">
        <pre className="max-h-52 min-w-full p-2 font-mono text-[10px] leading-relaxed">
          {lines.map((line, lineIndex) => {
            const lineNumber = lineIndex + 1;
            const active = lineNumber === step.line;
            return (
              <div
                key={lineNumber}
                className={`flex gap-2 px-1 ${
                  active ? 'bg-yellow font-bold text-ink' : lineNumber < step.line ? 'text-paper/70' : 'text-paper/40'
                }`}
              >
                <span className="w-6 shrink-0 text-right select-none opacity-70">{lineNumber}</span>
                <span className="whitespace-pre">{line || ' '}</span>
              </div>
            );
          })}
        </pre>
      </div>

      {loops.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {loops.map((loop, depth) => (
            <span
              key={`${loop.id}-${depth}`}
              className="inline-flex items-center gap-1.5 border-2 border-ink bg-yellow/70 px-2 py-0.5 font-mono text-[10px]"
              title={loop.label}
            >
              <span className="font-bold">{depth === 0 ? 'loop' : `loop ${depth + 1}`}</span>
              <span>round {loop.iteration}</span>
              {loop.condition ? (
                <span className={`border border-ink px-1 font-bold ${loop.result ? 'bg-mint' : 'bg-orange'}`}>
                  {loop.condition} → {loop.result ? 'true' : 'false'}
                </span>
              ) : null}
            </span>
          ))}
        </div>
      ) : null}

      <div>
        <div className="label-mono mb-1.5">Memory · variables in {step.stack[step.stack.length - 1]}()</div>
        {step.vars.length === 0 ? (
          <p className="font-mono text-[10px] text-ink-faint">No local variables at this step yet.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {step.vars.map((variable) => (
              <ValueView
                key={variable.name}
                variable={variable}
                previous={previous?.vars.find((item) => item.name === variable.name)}
              />
            ))}
          </div>
        )}
      </div>

      {step.stack.length > 1 ? (
        <div>
          <div className="label-mono mb-1">Call stack · newest first</div>
          <div className="flex flex-wrap gap-1.5">
            {[...step.stack].reverse().map((name, i) => (
              <span
                key={`${name}-${i}`}
                className={`chip font-mono text-[10px] ${i === 0 ? 'bg-yellow' : 'bg-card'}`}
              >
                {name === 'script' ? 'global' : `${name}()`}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {step.globals.length > 0 ? (
        <details className="border-2 border-ink bg-card">
          <summary className="cursor-pointer px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">
            Top-level values ({step.globals.length})
          </summary>
          <div className="flex flex-col gap-2 border-t-2 border-ink/20 p-2">
            {step.globals.map((variable) => (
              <ValueView
                key={variable.name}
                variable={variable}
                previous={previousGlobals?.find((item) => item.name === variable.name)}
              />
            ))}
          </div>
        </details>
      ) : null}

      {session && session.logs.length > 0 ? (
        <details className="border-2 border-ink bg-card">
          <summary className="cursor-pointer px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">
            Console output ({Math.min(step.logCount, session.logs.length)} lines so far)
          </summary>
          <pre className="max-h-36 overflow-auto border-t-2 border-ink/20 p-2 font-mono text-[10px] leading-relaxed text-ink-soft">
            {session.logs.slice(0, step.logCount).join('\n') || 'No console output yet.'}
          </pre>
        </details>
      ) : null}
    </div>
  );
}
