'use client';

import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@/lib/progress/progress-context';
import { importFromCsv, importFromJson, type ImportReport } from '@/lib/problems/import';
import type { LanguageAvailability } from '@/lib/execution/contracts';
import { Icon } from '@/components/ui/icon';

export function SettingsPanel() {
  const { state, ready, saveSettings, importState, resetProgress, syncStatus, retrySync } = useProgress();
  const [engines, setEngines] = useState<LanguageAvailability[]>([]);
  const [resetArmed, setResetArmed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const progressInput = useRef<HTMLInputElement | null>(null);
  const problemsInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch('/api/execution')
      .then((res) => res.json())
      .then((data: { engines?: LanguageAvailability[] }) => setEngines(data.engines ?? []))
      .catch(() => setEngines([]));
  }, []);

  useEffect(() => {
    if (!resetArmed) return;
    const timer = window.setTimeout(() => setResetArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [resetArmed]);

  const exportProgress = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dsa-lab-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage('Progress exported.');
  };

  const handleProgressImport = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setMessage(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      importState(parsed);
      setMessage('Progress imported. Your old data was replaced.');
    } catch {
      setError('That file is not valid DSA Lab progress JSON.');
    }
  };

  const handleProblemsFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setMessage(null);
    const text = await file.text();
    const report = file.name.toLowerCase().endsWith('.csv') ? importFromCsv(text) : importFromJson(text);
    setImportReport(report);
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="border-[3px] border-ink bg-card p-4 shadow-brutal">
        <p className="label-mono mb-1">Settings</p>
        <h1 className="font-display text-4xl font-bold uppercase leading-none sm:text-5xl">Tune the lab</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          Editor preferences, account data and the execution environment. Your progress and solution code are stored in
          the app database under your Google account.
        </p>
      </header>

      {message ? (
        <p className="border-[3px] border-ink bg-mint px-3 py-2 font-mono text-xs" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="border-[3px] border-ink bg-orange px-3 py-2 font-mono text-xs" role="alert">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border-[3px] border-ink bg-card p-4">
          <h2 className="mb-3 border-b-[3px] border-ink pb-1.5 font-display text-xl font-bold">Editor</h2>
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="flex items-center justify-between font-mono text-[11px] font-bold">
                Font size
                <span className="border-2 border-ink bg-yellow px-1.5">{state.settings.fontSize}px</span>
              </span>
              <input
                type="range"
                min={11}
                max={18}
                step={1}
                value={state.settings.fontSize}
                onChange={(event) => saveSettings({ fontSize: Number(event.target.value) })}
                disabled={!ready}
                className="h-2 cursor-pointer appearance-none border-2 border-ink bg-paper accent-blue"
              />
            </label>

            <label className="flex items-center justify-between gap-2 border-2 border-ink bg-paper/50 px-2 py-1.5">
              <span className="font-mono text-[11px] font-bold">Word wrap in the editor</span>
              <input
                type="checkbox"
                checked={state.settings.wordWrap}
                onChange={(event) => saveSettings({ wordWrap: event.target.checked })}
                className="h-4 w-4 accent-blue"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold">Default playback speed</span>
              <select
                value={state.settings.defaultSpeed}
                onChange={(event) => saveSettings({ defaultSpeed: Number(event.target.value) })}
                className="border-2 border-ink bg-card px-2 py-1.5 font-mono text-xs"
              >
                {[0.5, 1, 1.5, 2].map((speed) => (
                  <option key={speed} value={speed}>
                    {speed}×
                  </option>
                ))}
              </select>
            </label>
            <p className="font-mono text-[10px] leading-snug text-ink-faint">
              Editor preferences apply in the playground. Playback speed sets the starting speed for visualizations and debugging.
            </p>
            <div className="flex items-center gap-2 font-mono text-[10px]" role="status">
              <span>{!ready ? 'Loading settings…' : syncStatus === 'saving' ? 'Saving changes…' : syncStatus === 'error' ? 'Could not save changes.' : syncStatus === 'saved' ? 'Changes saved.' : 'Settings loaded.'}</span>
              {syncStatus === 'error' ? <button type="button" onClick={retrySync} className="btn px-2 py-1">Retry</button> : null}
            </div>
          </div>
        </section>

        <section className="border-[3px] border-ink bg-card p-4">
          <h2 className="mb-3 border-b-[3px] border-ink pb-1.5 font-display text-xl font-bold">Your data</h2>
          <dl className="mb-3 grid grid-cols-4 gap-1.5 font-mono text-[10px]">
            <div className="border-2 border-ink bg-paper/50 px-1.5 py-1">
              <dt className="text-ink-faint">Saved</dt>
              <dd className="text-sm font-bold">{state.bookmarks.length}</dd>
            </div>
            <div className="border-2 border-ink bg-paper/50 px-1.5 py-1">
              <dt className="text-ink-faint">Tracked</dt>
              <dd className="text-sm font-bold">{Object.keys(state.progress).length}</dd>
            </div>
            <div className="border-2 border-ink bg-paper/50 px-1.5 py-1">
              <dt className="text-ink-faint">Days</dt>
              <dd className="text-sm font-bold">{state.activity.length}</dd>
            </div>
            <div className="border-2 border-ink bg-paper/50 px-1.5 py-1">
              <dt className="text-ink-faint">Runs</dt>
              <dd className="text-sm font-bold">{state.runs?.length ?? 0}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportProgress} aria-label="Export progress" title="Export progress" className="btn min-h-[42px] px-3 text-xs">
              <Icon name="download" />
            </button>
            <button type="button" onClick={() => progressInput.current?.click()} aria-label="Import progress" title="Import progress" className="btn min-h-[42px] px-3 text-xs">
              <Icon name="upload" />
            </button>
            <input
              ref={progressInput}
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(event) => {
                void handleProgressImport(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (!resetArmed) {
                  setResetArmed(true);
                  return;
                }
                resetProgress();
                setResetArmed(false);
                setMessage('All progress, saved code and run history were erased.');
              }}
              className={`btn min-h-[42px] px-3 text-xs ${resetArmed ? 'bg-orange' : ''}`}
            >
              {resetArmed ? 'Click again to erase' : 'Reset all progress'}
            </button>
          </div>
          <p className="mt-2 font-mono text-[10px] leading-snug text-ink-faint">
            Progress, bookmarks, code and run measurements sync to MongoDB for your Google account. A local copy is
            kept for offline use. Export includes your recent run history.
          </p>
        </section>

        <section className="border-[3px] border-ink bg-card p-4">
          <h2 className="mb-3 border-b-[3px] border-ink pb-1.5 font-display text-xl font-bold">Execution</h2>
          <ul className="flex flex-col gap-2">
            {engines.length === 0 ? (
              <li className="font-mono text-xs text-ink-faint">Checking the server…</li>
            ) : (
              engines.map((engine) => (
                <li key={engine.language} className="border-2 border-ink p-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase">{engine.language}</span>
                    <span
                      className={`border-2 border-ink px-1.5 font-mono text-[9px] font-bold uppercase ${
                        engine.available ? 'bg-mint' : 'bg-orange'
                      }`}
                    >
                      {engine.available ? 'available' : 'not configured'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">{engine.reason}</p>
                  {engine.detail ? <p className="mt-1 font-mono text-[10px] text-ink-faint">{engine.detail}</p> : null}
                </li>
              ))
            )}
          </ul>
          <p className="mt-2 border-2 border-dashed border-ink/30 p-2 font-mono text-[10px] leading-snug text-ink-soft">
            To enable Java safely: deploy a container sandbox (for example Judge0 or an isolated worker), keep its
            credentials in server-only environment variables, and proxy /api/run to it. Never run Java directly on the
            app server and never send secrets to the browser.
          </p>
        </section>

        <section className="border-[3px] border-ink bg-card p-4">
          <h2 className="mb-3 border-b-[3px] border-ink pb-1.5 font-display text-xl font-bold">Import problems</h2>
          <p className="text-sm text-ink-soft">
            The library is data-driven. Add JSON or CSV metadata at build time with the import script, then restart the
            dev server.
          </p>
          <pre className="mt-2 overflow-x-auto border-2 border-ink bg-ink p-2 font-mono text-[10px] text-paper">
{`bun scripts/import-problems.ts problems.json
# or
bun scripts/import-problems.ts problems.csv`}
          </pre>
          <p className="mt-2 font-mono text-[10px] leading-snug text-ink-faint">
            Required: title, description, difficulty. Optional: topics (arrays|hashing), constraints, summary, examples,
            timeComplexity, spaceComplexity. Imported problems appear without a visualization or test runner, and the
            playground says so.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => problemsInput.current?.click()} className="btn min-h-[42px] px-3 text-xs">
              Check a file
            </button>
            <input
              ref={problemsInput}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              className="sr-only"
              onChange={(event) => {
                void handleProblemsFile(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
          </div>
          {importReport ? (
            <div className="mt-2 border-2 border-ink bg-paper/60 p-2 font-mono text-[10px]" role="status">
              <p className="font-bold">
                {importReport.problems.length} valid problem{importReport.problems.length === 1 ? '' : 's'} ·{' '}
                {importReport.errors.length} error{importReport.errors.length === 1 ? '' : 's'}
              </p>
              {importReport.errors.length > 0 ? (
                <ul className="mt-1 max-h-32 overflow-y-auto text-orange">
                  {importReport.errors.slice(0, 12).map((entry) => (
                    <li key={entry}>· {entry}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-ink-soft">The file is ready for the import script.</p>
              )}
            </div>
          ) : null}
        </section>
      </div>

      <section className="border-[3px] border-ink bg-card p-4">
        <h2 className="mb-2 border-b-[3px] border-ink pb-1.5 font-display text-xl font-bold">What this build does and does not do</h2>
        <ul className="grid gap-1.5 text-sm md:grid-cols-2">
          <li className="border-l-[3px] border-mint pl-2">Visualizations replay a deterministic trace from an instrumented reference implementation.</li>
          <li className="border-l-[3px] border-orange pl-2">Your own JavaScript is tested, debugged and shown in the execution visualizer on questions without a dedicated diagram.</li>
          <li className="border-l-[3px] border-mint pl-2">JavaScript runs in a fresh V8 context on the server with a 1.5 s limit per test.</li>
          <li className="border-l-[3px] border-orange pl-2">Java is shown but not executed here; no Java runtime or sandbox service is connected.</li>
          <li className="border-l-[3px] border-mint pl-2">Google accounts keep progress, bookmarks, code and run history synced across browsers.</li>
          <li className="border-l-[3px] border-orange pl-2">The sandbox is a practical local guard, not a hardened multi-tenant sandbox.</li>
        </ul>
      </section>
    </div>
  );
}
