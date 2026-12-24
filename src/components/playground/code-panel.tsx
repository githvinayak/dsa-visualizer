'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import type { Language, Problem } from '@/lib/problems/types';
import { LANGUAGE_LABELS } from '@/lib/problems/types';
import { buildReference } from '@/lib/trace/reference';
import { configureMonaco } from '@/lib/editor/monaco-setup';
import { useProgress } from '@/lib/progress/progress-context';
import type { RunResponse } from '@/lib/execution/contracts';
import { Icon } from '@/components/ui/icon';

const Editor = dynamic(() => import('@monaco-editor/react').then((mod) => mod.default), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center border-y-[3px] border-ink bg-card">
      <span className="font-mono text-xs text-ink-soft">Loading editor…</span>
    </div>
  ),
});

const LANGUAGES: Language[] = ['javascript', 'java'];

interface Props {
  problem: Problem;
  language: Language;
  onLanguage: (language: Language) => void;
  code: string;
  onCodeChange: (code: string) => void;
  highlightLine: number | null;
  onResetCode: () => void;
  onRun: () => void;
  onDebug: () => void;
  debugging: boolean;
  running: boolean;
  response: RunResponse | null;
  javaAvailable: boolean;
  javaReason?: string;
  tab: 'code' | 'reference';
  onTabChange: (tab: 'code' | 'reference') => void;
  debugLine: number | null;
  breakpoints: number[];
  onToggleBreakpoint: (line: number) => void;
  /** True after the question is solved or the learner chooses to open the solution. */
  solutionUnlocked: boolean;
}

export function CodePanel({
  problem,
  language,
  onLanguage,
  code,
  onCodeChange,
  highlightLine,
  onResetCode,
  onRun,
  onDebug,
  debugging,
  running,
  response,
  javaAvailable,
  javaReason,
  tab,
  onTabChange,
  debugLine,
  breakpoints,
  onToggleBreakpoint,
  solutionUnlocked,
}: Props) {
  const { state } = useProgress();
  const [copied, setCopied] = useState(false);
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);
  const decorationsRef = useRef<Monaco.editor.IEditorDecorationsCollection | null>(null);
  const tabRef = useRef(tab);
  const breakpointHandlerRef = useRef(onToggleBreakpoint);

  useEffect(() => {
    tabRef.current = tab;
    breakpointHandlerRef.current = onToggleBreakpoint;
  }, [tab, onToggleBreakpoint]);

  const reference = useMemo(() => buildReference(problem.reference[language]), [problem, language]);
  const supportsVisualization = Boolean(problem.visualization);
  const visibleTests = problem.runtime.tests.filter((test) => !test.hidden);
  const hiddenCount = problem.runtime.tests.length - visibleTests.length;

  useEffect(() => {
    configureMonaco();
  }, []);

  useEffect(() => {
    if (tab === 'reference' && !solutionUnlocked) onTabChange('code');
  }, [tab, solutionUnlocked, onTabChange]);

  useEffect(() => {
    if (tab === 'reference' && highlightLine && editorRef.current && monacoRef.current) {
      editorRef.current.revealLineInCenterIfOutsideViewport(highlightLine);
    }
  }, [highlightLine, tab]);

  useEffect(() => {
    if (tab === 'code' && debugLine && editorRef.current) {
      editorRef.current.revealLineInCenterIfOutsideViewport(debugLine);
    }
  }, [debugLine, tab]);

  const applyDecorations = useCallback(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    if (!decorationsRef.current) {
      decorationsRef.current = editor.createDecorationsCollection([]);
    }
    const next: Monaco.editor.IModelDeltaDecoration[] = [];
    if (tab === 'reference' && highlightLine) {
      next.push({
        range: new monaco.Range(highlightLine, 1, highlightLine, 1),
        options: { isWholeLine: true, className: 'monaco-active-line', glyphMarginClassName: 'monaco-active-glyph' },
      });
    }
    if (tab === 'code') {
      for (const line of breakpoints) {
        next.push({
          range: new monaco.Range(line, 1, line, 1),
          options: { glyphMarginClassName: 'monaco-breakpoint', linesDecorationsClassName: 'monaco-breakpoint' },
        });
      }
      if (debugLine) {
        next.push({
          range: new monaco.Range(debugLine, 1, debugLine, 1),
          options: {
            isWholeLine: true,
            className: 'monaco-debug-line',
            glyphMarginClassName: 'monaco-debug-glyph',
          },
        });
      }
    }
    decorationsRef.current.set(next);
  }, [highlightLine, tab, breakpoints, debugLine]);

  useEffect(() => {
    applyDecorations();
  }, [applyDecorations, language]);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    monaco.editor.defineTheme('dsa-lab', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '3155E7', fontStyle: 'bold' },
        { token: 'string', foreground: 'A03A12' },
        { token: 'number', foreground: 'B4245B' },
        { token: 'comment', foreground: '7A7265', fontStyle: 'italic' },
        { token: 'type', foreground: '1F7A4D' },
      ],
      colors: {
        'editor.background': '#FFFDF7',
        'editor.lineHighlightBackground': '#F5F0E8',
        'editorLineNumber.foreground': '#A39A88',
        'editorCursor.foreground': '#171717',
        'editor.selectionBackground': '#F9E54780',
        'editorIndentGuide.background1': '#E9E2D5',
      },
    });
    monaco.editor.setTheme(document.documentElement.classList.contains('dark') ? 'vs-dark' : 'dsa-lab');
    editor.onMouseDown((event) => {
      if (tabRef.current !== 'code') return;
      if (event.target.type !== monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) return;
      const line = event.target.position?.lineNumber;
      if (line) breakpointHandlerRef.current?.(line);
    });
    applyDecorations();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tab === 'code' ? code : reference.source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-label="Code editor" className="flex min-h-0 flex-col border-[3px] border-ink bg-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-ink px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-2xs font-bold uppercase tracking-[0.16em] text-paper/60">Code</span>
          <div className="flex border-2 border-paper/40" role="tablist" aria-label="Code view">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'code'}
              onClick={() => onTabChange('code')}
              className={`px-2 py-1 font-mono text-[10px] font-bold uppercase ${tab === 'code' ? 'bg-yellow text-ink' : 'text-paper/70 hover:text-paper'}`}
            >
              Your code
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'reference'}
              onClick={() => onTabChange('reference')}
              disabled={!supportsVisualization || !solutionUnlocked}
              title={
                !supportsVisualization
                  ? 'No reference solution file for this question yet'
                  : !solutionUnlocked
                    ? 'Solve the question, or choose Show optimal solution in the problem panel, to unlock this code'
                    : 'Read-only optimal implementation'
              }
              className={`px-2 py-1 font-mono text-[10px] font-bold uppercase disabled:opacity-40 ${
                tab === 'reference' ? 'bg-yellow text-ink' : 'text-paper/70 hover:text-paper'
              }`}
            >
              Solution code
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5" role="group" aria-label="Language">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              aria-pressed={language === lang}
              onClick={() => onLanguage(lang)}
              className={`border-2 px-2 py-1 font-mono text-[10px] font-bold uppercase ${
                language === lang ? 'border-yellow bg-yellow text-ink' : 'border-paper/40 text-paper/70 hover:text-paper'
              }`}
            >
              {LANGUAGE_LABELS[lang]}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b-2 border-ink bg-paper/70 px-2 py-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {tab === 'code' ? `${LANGUAGE_LABELS[language]} · your solution` : `${LANGUAGE_LABELS[language]} · optimal solution`}
        </span>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'} title={copied ? 'Copied' : 'Copy code'} className="border-2 border-ink bg-card p-1 hover:bg-yellow">
            <Icon name={copied ? 'check' : 'copy'} />
          </button>
          {tab === 'code' ? (
            <button
              type="button"
              onClick={onResetCode}
              aria-label="Reset code"
              title="Reset code"
              className="border-2 border-ink bg-card p-1 hover:bg-yellow"
            >
              <Icon name="reset" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="min-h-[300px] flex-1">
        <Editor
          height="320px"
          language={language === 'javascript' ? 'javascript' : 'java'}
          path={`${problem.id}.${language}.${tab === 'code' ? 'solution' : 'reference'}.${language}`}
          value={tab === 'code' ? code : reference.source}
          onChange={(value) => {
            // Only the writable solution model may change user code. Switching to
            // the reference tab also fires onChange with the read-only source;
            // that must never overwrite the user's work.
            if (tab !== 'code') return;
            const modelPath = editorRef.current?.getModel()?.uri.path ?? '';
            if (!modelPath.includes('.solution.')) return;
            onCodeChange(value ?? '');
          }}
          onMount={handleMount}
          theme="vs"
          options={{
            readOnly: tab === 'reference',
            fontSize: state.settings.fontSize,
            fontFamily: 'var(--font-mono), JetBrains Mono, monospace',
            minimap: { enabled: false },
            lineNumbers: 'on',
            wordWrap: state.settings.wordWrap ? 'on' : 'off',
            tabSize: 2,
            automaticLayout: true,
            scrollBeyondLastLine: false,
            renderLineHighlight: tab === 'reference' ? 'none' : 'line',
            bracketPairColorization: { enabled: true },
            padding: { top: 10, bottom: 10 },
            glyphMargin: true,
            scrollbar: { horizontalScrollbarSize: 8, verticalScrollbarSize: 8 },
            ariaLabel: tab === 'code' ? 'Your solution code' : 'Reference implementation',
          }}
        />
      </div>

      <div className="border-y-[3px] border-ink bg-paper/60 px-2 py-1.5">
        <details>
          <summary className="cursor-pointer font-mono text-[10px] font-bold uppercase tracking-wide">
            Test cases · {visibleTests.length} visible{hiddenCount > 0 ? ` + ${hiddenCount} hidden` : ''}
          </summary>
          <ul className="mt-1.5 flex flex-col gap-1">
            {visibleTests.map((test) => (
              <li key={test.name} className="border-2 border-ink/30 bg-card px-1.5 py-1 font-mono text-[10px]">
                <span className="font-bold">{test.name}</span>
                <span className="ml-1 text-ink-soft">
                  {problem.runtime.functionName}({test.args.map((arg) => JSON.stringify(arg)).join(', ')}) → {JSON.stringify(test.expected)}
                </span>
              </li>
            ))}
            {hiddenCount > 0 ? (
              <li className="border-2 border-dashed border-ink/30 px-1.5 py-1 font-mono text-[10px] text-ink-faint">
                {hiddenCount} hidden test{hiddenCount === 1 ? '' : 's'} run with the visible ones.
              </li>
            ) : null}
            {problem.runtime.executionNote ? (
              <li className="border-2 border-ink bg-yellow/50 px-1.5 py-1 font-mono text-[10px]">{problem.runtime.executionNote}</li>
            ) : null}
          </ul>
        </details>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-2 py-2">
        <button
          type="button"
          onClick={onRun}
          disabled={running || problem.runtime.tests.length === 0 || (language === 'java' && !javaAvailable)}
          title={problem.runtime.tests.length === 0 ? 'No test cases are configured for this imported question.' : undefined}
          className="btn btn-primary min-h-[46px] flex-1 text-sm"
        >
          <Icon name="play" />{running ? 'Running…' : 'Run tests'}
        </button>
        <button
          type="button"
          onClick={onDebug}
          disabled={debugging || running || problem.runtime.tests.length === 0 || language === 'java'}
          title={
            language === 'java'
              ? 'Java debugging needs an isolated JVM with JPDA/JDI. No JDK is configured here.'
              : 'Run your code with instrumentation and step through it'
          }
          className="btn btn-blue min-h-[46px] px-3 text-sm"
        >
          <Icon name="bug" />{debugging ? 'Debugging…' : 'Debug'}
        </button>
        {language === 'java' && !javaAvailable ? (
          <p className="w-full border-2 border-ink bg-yellow/60 px-2 py-1 font-mono text-[10px] leading-snug">
            Java cannot run here. {javaReason ?? 'No sandbox service is configured.'} The reference tab still shows the
            Java implementation. Use JavaScript to execute code, or connect a sandbox service (see Settings).
          </p>
        ) : (
          <p className="font-mono text-[10px] text-ink-faint">Runs on the server in a restricted V8 context.</p>
        )}
      </div>

    </section>
  );
}
