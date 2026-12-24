'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getNeighbours, getPattern, getProblem } from '@/lib/problems/registry';
import type { Language } from '@/lib/problems/types';
import { buildReference } from '@/lib/trace/reference';
import { useProgress } from '@/lib/progress/progress-context';
import { runTests } from '@/lib/execution/client';
import type { LanguageAvailability, RunResponse } from '@/lib/execution/contracts';
import { fetchDebugSession } from '@/lib/debug/client';
import type { DebugSession } from '@/lib/debug/types';
import { ProblemPanel } from '@/components/playground/problem-panel';
import { VisualizationPanel } from '@/components/playground/visualization-panel';
import { DebuggerPanel } from '@/components/playground/debugger-panel';
import { ExecutionPanel } from '@/components/playground/execution-panel';
import { CodePanel } from '@/components/playground/code-panel';
import { TestResults } from '@/components/playground/test-results';
import { DifficultyBadge } from '@/components/ui/difficulty-badge';

type MobileTab = 'problem' | 'code' | 'tests';

function debugArgsFor(
  problem: NonNullable<ReturnType<typeof getProblem>>,
  parsed: ReturnType<NonNullable<ReturnType<typeof getProblem>>['runtime']['parse']> | null,
): unknown[] {
  if (problem.runtime.tests.length > 0) {
    if (parsed && parsed.ok) return parsed.args;
    const first = problem.runtime.tests.find((test) => !test.hidden) ?? problem.runtime.tests[0];
    return first.args;
  }
  return [];
}

const MOBILE_TABS: { id: MobileTab; label: string }[] = [
  { id: 'problem', label: 'Problem' },
  { id: 'code', label: 'Code' },
  { id: 'tests', label: 'Tests' },
];

export function Playground({ slug }: { slug: string }) {
  const problem = getProblem(slug);
  const { ready, getCode, setCode, recordVisit, recordAttempt, recordSolved, recordRun, statusOf, state } = useProgress();
  const [solutionShown, setSolutionShown] = useState(false);
  const [urlPattern, setUrlPattern] = useState<string | undefined>(undefined);

  // Read ?pattern= after mount. This keeps static pages static and lets the
  // learner keep the pattern they came from when a question sits in two patterns.
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get('pattern') ?? undefined;
    setUrlPattern(value);
  }, [slug]);

  const [language, setLanguage] = useState<Language>('javascript');
  const [codeByLanguage, setCodeByLanguage] = useState<Record<Language, string>>({
    javascript: '',
    java: '',
  });
  const [input, setInput] = useState(problem?.runtime.defaultInput ?? '');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(state.settings.defaultSpeed);
  const [running, setRunning] = useState(false);
  const [response, setResponse] = useState<RunResponse | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('code');
  const [problemOpen, setProblemOpen] = useState(true);
  const [codeTab, setCodeTab] = useState<'code' | 'reference'>('code');
  const [engines, setEngines] = useState<LanguageAvailability[]>([]);
  const [centerTab, setCenterTab] = useState<'visualize' | 'debug'>('visualize');
  const [rightTab, setRightTab] = useState<'tests' | 'debug'>('tests');
  const [visualizeOpen, setVisualizeOpen] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [debug, setDebug] = useState<DebugSession | null>(null);
  const [debugIndex, setDebugIndex] = useState(0);
  const [debugPlaying, setDebugPlaying] = useState(false);
  const [debugSpeed, setDebugSpeed] = useState(state.settings.defaultSpeed);
  const [debugging, setDebugging] = useState(false);
  const [breakpoints, setBreakpoints] = useState<number[]>([]);

  useEffect(() => {
    if (!ready) return;
    setSpeed(state.settings.defaultSpeed);
    setDebugSpeed(state.settings.defaultSpeed);
  }, [ready, state.settings.defaultSpeed]);

  const defaultCodeFor = useCallback(
    (lang: Language) => (problem ? buildReference(problem.code[lang]).source : ''),
    [problem],
  );

  const visitedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!problem || visitedRef.current === problem.id) return;
    visitedRef.current = problem.id;
    recordVisit(problem.id);
  }, [problem, recordVisit]);

  // Load saved code when storage becomes readable and whenever the problem
  // changes. Edits are written back on every keystroke, so this never loses
  // work, and each language keeps its own code.
  useEffect(() => {
    if (!problem || !ready) return;
    setCodeByLanguage({
      javascript: getCode(problem.id, 'javascript') ?? defaultCodeFor('javascript'),
      java: getCode(problem.id, 'java') ?? defaultCodeFor('java'),
    });
    setInput(problem.runtime.defaultInput);
    setIndex(0);
    setPlaying(false);
    setResponse(null);
    setCodeTab('code');
    setDebug(null);
    setDebugPlaying(false);
    setDebugIndex(0);
    setBreakpoints([]);
    setCenterTab('visualize');
    setRightTab('tests');
    setVisualizeOpen(false);
    setHintOpen(false);
    setHintIndex(0);
    setSolutionOpen(false);
    setSolutionShown(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, problem?.id]);

  useEffect(() => {
    if (!problem) return;
    let active = true;
    fetch('/api/execution')
      .then((res) => res.json())
      .then((data: { engines?: LanguageAvailability[] }) => {
        if (active && Array.isArray(data.engines)) setEngines(data.engines);
      })
      .catch(() => {
        if (active) setEngines([]);
      });
    return () => {
      active = false;
    };
  }, [problem]);

  const parsed = useMemo(() => {
    if (!problem?.visualization) return null;
    return problem.runtime.parse(input);
  }, [problem, input]);

  const steps = useMemo(() => {
    if (!problem?.visualization) return [];
    if (parsed && !parsed.ok) return [];
    return problem.visualization.trace(input).steps;
  }, [problem, input, parsed]);

  const inputError = parsed && !parsed.ok ? parsed.error : null;

  // Questions without an algorithm-specific trace use the execution visualizer:
  // it runs the learner's own JavaScript with the example arguments.
  const activeCode = problem ? codeByLanguage[language] || defaultCodeFor(language) : '';
  useEffect(() => {
    if (!problem || problem.visualization) return;
    if (!visualizeOpen || language !== 'javascript') return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const debugArgs = debugArgsFor(problem, parsed);
      setDebugging(true);
      try {
        const session = await fetchDebugSession(problem.slug, language, activeCode, debugArgs ?? []);
        if (cancelled) return;
        setDebug(session);
        setDebugIndex(0);
        setDebugPlaying(false);
      } catch {
        if (cancelled) return;
        setDebug({
          status: 'error',
          steps: [],
          logs: [],
          error: 'The trace request failed. Check that the server is running and try again.',
          errorLine: null,
          functionName: problem.runtime.functionName,
          argsPreview: '',
          durationMs: 0,
          language,
        });
      } finally {
        if (!cancelled) setDebugging(false);
      }
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem, centerTab, language, activeCode, parsed]);

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
    setResponse(null);
    setDebug(null);
    setDebugPlaying(false);
    setDebugIndex(0);
  }, [input]);

  useEffect(() => {
    if (!debugPlaying) return;
    const steps = debug?.steps ?? [];
    if (steps.length === 0 || debugIndex >= steps.length - 1) {
      setDebugPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebugIndex((current) => Math.min(current + 1, steps.length - 1));
    }, Math.round(700 / debugSpeed));
    return () => window.clearTimeout(timer);
  }, [debugPlaying, debugIndex, debug, debugSpeed]);

  useEffect(() => {
    if (!playing) return;
    if (steps.length === 0) {
      setPlaying(false);
      return;
    }
    if (index >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const delay = Math.round(900 / speed);
    const timer = window.setTimeout(() => {
      setIndex((current) => Math.min(current + 1, steps.length - 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, index, steps.length, speed]);

  const togglePlay = useCallback(() => {
    if (!problem?.visualization || steps.length === 0) return;
    setPlaying((wasPlaying) => {
      if (wasPlaying) return false;
      if (index >= steps.length - 1) setIndex(0);
      return true;
    });
    recordAttempt(problem.id);
  }, [problem, steps.length, index, recordAttempt]);

  const stepForward = useCallback(() => {
    setPlaying(false);
    setIndex((current) => Math.min(current + 1, Math.max(0, steps.length - 1)));
  }, [steps.length]);

  const stepBack = useCallback(() => {
    setPlaying(false);
    setIndex((current) => Math.max(0, current - 1));
  }, []);

  const resetTrace = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);

  const seek = useCallback(
    (value: number) => {
      setPlaying(false);
      setIndex(Math.max(0, Math.min(value, Math.max(0, steps.length - 1))));
    },
    [steps.length],
  );

  const seekDebug = useCallback(
    (value: number) => {
      setDebugPlaying(false);
      const total = debug?.steps.length ?? 0;
      setDebugIndex(Math.max(0, Math.min(value, Math.max(0, total - 1))));
    },
    [debug],
  );

  const toggleBreakpoint = useCallback((line: number) => {
    setBreakpoints((current) =>
      current.includes(line) ? current.filter((item) => item !== line) : [...current, line].sort((a, b) => a - b),
    );
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, button, a, [contenteditable="true"], .monaco-editor')) return;
      if ((centerTab === 'debug' || (centerTab === 'visualize' && problem && !problem.visualization)) && debug) {
        if (event.code === 'Space') {
          event.preventDefault();
          setDebugPlaying((wasPlaying) => !wasPlaying);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          seekDebug(debugIndex + 1);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          seekDebug(debugIndex - 1);
        }
        return;
      }
      if (event.code === 'Space') {
        event.preventDefault();
        togglePlay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepForward();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, stepForward, stepBack, centerTab, debug, debugIndex, seekDebug]);

  if (!problem) {
    return (
      <div className="border-[3px] border-ink bg-card p-6">
        <h1 className="font-display text-2xl font-bold">Problem not found</h1>
        <Link href="/problems" className="mt-2 inline-block font-mono text-sm underline">
          Back to the problem library
        </Link>
      </div>
    );
  }

  const activePattern = urlPattern && getPattern(urlPattern) ? urlPattern : undefined;
  const neighbours = getNeighbours(problem.slug, activePattern);
  const solved = statusOf(problem.id) === 'solved';
  const reference = buildReference(problem.reference[language]);
  const activeLine = steps[index] ? reference.lineMap[steps[index].lineKey] ?? null : null;
  const code = codeByLanguage[language] || defaultCodeFor(language);
  const javascriptEngine = engines.find((engine) => engine.language === 'javascript');
  const javaEngine = engines.find((engine) => engine.language === 'java');
  const javaAvailable = javaEngine ? javaEngine.available : false;

  const handleCodeChange = (value: string) => {
    setCodeByLanguage((prev) => ({ ...prev, [language]: value }));
    setCode(problem.id, language, value);
    // A trace belongs to the code that made it.
    setDebug(null);
    setDebugPlaying(false);
    setDebugIndex(0);
  };

  const handleLanguage = (next: Language) => {
    if (next === language) return;
    setLanguage(next);
    setDebug(null);
    setDebugPlaying(false);
    setDebugIndex(0);
  };

  const handleResetCode = () => {
    const starter = defaultCodeFor(language);
    setCodeByLanguage((prev) => ({ ...prev, [language]: starter }));
    setCode(problem.id, language, starter);
  };

  const handleRun = async () => {
    const startedAt = performance.now();
    setRunning(true);
    setResponse(null);
    setCodeTab('code');
    recordAttempt(problem.id);
    try {
      const result = await runTests(problem.id, language, code);
      setResponse(result);
      recordRun({
        problemId: problem.id,
        language,
        durationMs: Math.round(performance.now() - startedAt),
        passed: result.passed,
        total: result.total,
        success: result.ok,
        completedAt: new Date().toISOString(),
      });
      // Imported metadata-only questions have no runner and cannot be marked solved.
      if (result.ok && problem.runtime.tests.length > 0) recordSolved(problem.id);
    } catch {
      setResponse({
        ok: false,
        language,
        status: 'error',
        summary: 'The run request failed. Check that the server is running and try again.',
        results: [],
        passed: 0,
        total: 0,
        logs: [],
        error: 'Network error.',
      });
    } finally {
      setRunning(false);
    }
  };

  const handleDebug = async (focus: boolean = true) => {
    const debugArgs = debugArgsFor(problem, parsed);
    setDebugging(true);
    setDebugPlaying(false);
    if (focus) setRightTab('debug');
    setMobileTab('tests');
    recordAttempt(problem.id);
    try {
      const session = await fetchDebugSession(problem.slug, language, code, debugArgs ?? []);
      setDebug(session);
      setDebugIndex(0);
    } catch {
      setDebug({
        status: 'error',
        steps: [],
        logs: [],
        error: 'The debug request failed. Check that the server is running and try again.',
        errorLine: null,
        functionName: problem.runtime.functionName,
        argsPreview: '',
        durationMs: 0,
        language,
      });
    } finally {
      setDebugging(false);
    }
  };

  const debugLine = debug && centerTab === 'debug' ? debug.steps[debugIndex]?.line ?? null : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-[3px] border-ink bg-card px-3 py-2">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wide">
          <Link href="/problems" className="text-ink-soft hover:underline">
            Plan
          </Link>
          <span aria-hidden>/</span>
          <Link
            href={neighbours.pattern ? `/problems?pattern=${neighbours.pattern.id}` : '/problems'}
            className="text-ink-soft hover:underline"
          >
            {neighbours.pattern
              ? `P${String(neighbours.pattern.number).padStart(2, '0')} ${neighbours.pattern.title}`
              : `P${String(problem.patternNumber ?? '?').padStart(2, '0')} ${problem.patternTitle ?? ''}`}
          </Link>
          {neighbours.position && neighbours.pattern ? (
            <span className="text-ink-faint">
              · {neighbours.position}/{neighbours.pattern.problems.length}
            </span>
          ) : null}
          <DifficultyBadge difficulty={problem.difficulty} size="sm" />
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setProblemOpen((open) => !open)}
            aria-pressed={problemOpen}
            className="hidden border-2 border-ink bg-paper px-2 py-1 font-mono text-[10px] font-bold hover:bg-yellow xl:inline-flex"
          >
            {problemOpen ? '« Hide brief' : '» Show brief'}
          </button>
          {neighbours.next ? (
            <Link
              href={`/problems/${neighbours.next.slug}${neighbours.pattern ? `?pattern=${neighbours.pattern.id}` : ''}`}
              className="inline-flex items-center gap-1 border-2 border-ink bg-paper px-2 py-1 font-mono text-[10px] font-bold hover:bg-yellow"
            >
              Next ›
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-3 border-[3px] border-ink bg-card lg:hidden" role="tablist" aria-label="Workspace panels">
        {MOBILE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mobileTab === tab.id}
            onClick={() => setMobileTab(tab.id)}
            className={`min-h-[44px] border-r-2 border-ink px-2 font-display text-sm font-bold last:border-r-0 ${
              mobileTab === tab.id ? 'bg-yellow' : 'bg-card'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setVisualizeOpen(true)}
          className="btn btn-quiet min-h-[36px] px-3 text-xs"
        >
          Visualize
        </button>
        {neighbours.next ? (
          <Link
            href={`/problems/${neighbours.next.slug}${neighbours.pattern ? `?pattern=${neighbours.pattern.id}` : ''}`}
            className="inline-flex items-center gap-1 border-2 border-ink bg-paper px-2 py-1 font-mono text-[10px] font-bold hover:bg-yellow"
          >
            Next ›
          </Link>
        ) : null}
      </div>

      <div
        className={`grid min-h-0 gap-4 lg:grid-cols-[minmax(260px,320px)_minmax(0,1fr)_minmax(320px,380px)] ${problemOpen ? '' : 'lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]'}`}
      >
        {problemOpen ? (
          <div className={`${mobileTab === 'problem' ? 'block' : 'hidden'} lg:block`}>
            <div className="lg:sticky lg:top-[86px] lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto">
              <ProblemPanel
                problem={problem}
                neighbours={neighbours}
                language={language}
                solved={solved}
                solutionShown={solutionShown}
                onShowSolution={() => setSolutionShown(true)}
                onHideSolution={() => setSolutionShown(false)}
                onClose={() => setProblemOpen(false)}
                onHint={() => {
                  setHintIndex(0);
                  setHintOpen(true);
                }}
                onSolution={() => {
                  if (solved) setSolutionOpen(true);
                }}
              />
            </div>
          </div>
        ) : null}

        <div className={`${mobileTab === 'code' ? 'block' : 'hidden'} min-w-0 lg:block`}>
          <div className="lg:sticky lg:top-[86px] lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto">
            <CodePanel
              problem={problem}
              language={language}
              onLanguage={handleLanguage}
              code={code}
              onCodeChange={handleCodeChange}
              highlightLine={activeLine}
              onResetCode={handleResetCode}
              onRun={handleRun}
              onDebug={() => handleDebug(true)}
              debugging={debugging}
              running={running}
              response={response}
              javaAvailable={javaAvailable}
              javaReason={javaEngine?.reason}
              tab={codeTab}
              onTabChange={setCodeTab}
              debugLine={debugLine}
              breakpoints={breakpoints}
              onToggleBreakpoint={toggleBreakpoint}
              solutionUnlocked={solved || solutionShown}
            />
            <div className="mt-2 border-[3px] border-ink bg-card px-2 py-1.5 font-mono text-[9px] leading-snug text-ink-faint">
              Engine: {javascriptEngine?.available ? 'JavaScript · server V8 context' : 'JavaScript · checking…'} · Java{' '}
              {javaAvailable ? 'available' : 'not configured'} · your progress syncs to the app database.
            </div>
          </div>
        </div>

        <div className={`${mobileTab === 'tests' ? 'block' : 'hidden'} min-w-0 lg:block`}>
          <div className="lg:sticky lg:top-[86px] lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto">
            <div className="mb-2 flex border-[3px] border-ink bg-card" role="tablist" aria-label="Right panel">
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'tests'}
                onClick={() => setRightTab('tests')}
                className={`min-h-[40px] flex-1 border-r-2 border-ink px-3 font-mono text-[10px] font-bold uppercase tracking-wide ${
                  rightTab === 'tests' ? 'bg-yellow' : 'hover:bg-yellow/30'
                }`}
              >
                Tests
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'debug'}
                onClick={() => setRightTab('debug')}
                className={`min-h-[40px] flex-1 px-3 font-mono text-[10px] font-bold uppercase tracking-wide ${
                  rightTab === 'debug' ? 'bg-yellow' : 'hover:bg-yellow/30'
                }`}
              >
                Debug{debug ? ` · ${debug.steps.length} steps` : ''}
              </button>
            </div>
            {rightTab === 'tests' ? (
              response ? (
                <TestResults response={response} running={running} />
              ) : (
                <div className="border-[3px] border-ink bg-card p-3 font-mono text-[10px] text-ink-soft">
                  Run tests to see results here.
                </div>
              )
            ) : (
              <DebuggerPanel
                session={debug}
                loading={debugging}
                language={language}
                index={debugIndex}
                onIndex={seekDebug}
                playing={debugPlaying}
                onTogglePlay={() => setDebugPlaying((wasPlaying) => !wasPlaying)}
                speed={debugSpeed}
                onSpeed={setDebugSpeed}
                breakpoints={breakpoints}
                onClear={() => {
                  setDebug(null);
                  setDebugPlaying(false);
                  setDebugIndex(0);
                }}
              />
            )}
          </div>
        </div>
      </div>

      {visualizeOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-auto border-[3px] border-ink bg-card">
            <header className="flex items-center justify-between border-b-[3px] border-ink bg-ink px-3 py-2 text-paper">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wide">Visualize</span>
              <button type="button" onClick={() => setVisualizeOpen(false)} className="border-2 border-paper/50 px-2 py-1 font-mono text-[10px] font-bold hover:border-paper">
                Close
              </button>
            </header>
            <div className="p-3">
              {problem.visualization ? (
                <VisualizationPanel
                  problem={problem}
                  input={input}
                  onInput={setInput}
                  inputError={inputError}
                  steps={steps}
                  index={index}
                  onIndex={seek}
                  playing={playing}
                  onTogglePlay={togglePlay}
                  onStepBack={stepBack}
                  onStepForward={stepForward}
                  onReset={resetTrace}
                  speed={speed}
                  onSpeed={setSpeed}
                  onRandom={() => setInput(problem.runtime.random())}
                  onResetInput={() => setInput(problem.runtime.defaultInput)}
                />
              ) : (
                <ExecutionPanel
                  problem={problem}
                  language={language}
                  code={code}
                  session={debug}
                  loading={debugging}
                  index={debugIndex}
                  onIndex={seekDebug}
                  playing={debugPlaying}
                  onTogglePlay={() => {
                    if (debugIndex >= (debug?.steps.length ?? 0) - 1) setDebugIndex(0);
                    setDebugPlaying((wasPlaying) => !wasPlaying);
                  }}
                  speed={debugSpeed}
                  onSpeed={setDebugSpeed}
                  onRun={() => handleDebug(false)}
                  onStop={() => {
                    setDebug(null);
                    setDebugPlaying(false);
                    setDebugIndex(0);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      ) : null}

      {hintOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
          <div className="w-full max-w-lg border-[3px] border-ink bg-card p-4">
            <header className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Hint</h2>
              <button type="button" onClick={() => setHintOpen(false)} className="border-2 border-ink px-2 py-1 font-mono text-[10px] font-bold hover:bg-yellow">
                Close
              </button>
            </header>
            <div className="flex flex-col gap-2">
              {(problem.hints.length > 0
                ? problem.hints
                : [
                    `Brute force first: ${problem.learning.bruteForce}`,
                    `Key observation: ${problem.learning.intuition}`,
                    `Optimized approach: ${problem.learning.optimized}`,
                  ]).slice(0, hintIndex + 1).map((hint, i) => (
                <p key={i} className="border-l-2 border-blue pl-2 text-sm">
                  <span className="font-mono text-[10px] font-bold text-blue">HINT {i + 1} </span>
                  {hint}
                </p>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              {hintIndex + 1 < (problem.hints.length || 3) ? (
                <button type="button" onClick={() => setHintIndex((n) => n + 1)} className="btn btn-quiet min-h-[36px] px-2 text-xs">
                  Next hint
                </button>
              ) : null}
              <button type="button" onClick={() => setHintOpen(false)} className="btn btn-quiet min-h-[36px] px-2 text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {solutionOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-auto border-[3px] border-ink bg-card p-4">
            <header className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Solution explanation</h2>
              <button type="button" onClick={() => setSolutionOpen(false)} className="border-2 border-ink px-2 py-1 font-mono text-[10px] font-bold hover:bg-yellow">
                Close
              </button>
            </header>
            <div className="flex flex-col gap-3 text-sm">
              <div>
                <h3 className="label-mono mb-1">Optimal approach</h3>
                <p>{problem.learning.optimized}</p>
              </div>
              <div>
                <h3 className="label-mono mb-1">Why it works</h3>
                <p>{problem.learning.intuition}</p>
              </div>
              <div>
                <h3 className="label-mono mb-1">Line by line</h3>
                <ol className="ml-4 list-decimal space-y-1">
                  {problem.learning.walkthrough.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="label-mono mb-1">Complexity</h3>
                <p className="font-mono text-[10px]">
                  Brute: {problem.learning.bruteTimeComplexity ?? 'Not recorded'} time, {problem.learning.bruteSpaceComplexity ?? 'Not recorded'} space
                  {problem.learning.bruteComplexityEstimated ? ' (estimate)' : ''}
                </p>
                <p className="font-mono text-[10px]">
                  Optimized: {problem.learning.timeComplexity} time, {problem.learning.spaceComplexity} space
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
