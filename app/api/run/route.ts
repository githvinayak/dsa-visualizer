import { NextResponse } from 'next/server';
import { getProblem } from '@/lib/problems/registry';
import { runJavaScriptTests } from '@/lib/execution/js-sandbox';
import type { RunResponse } from '@/lib/execution/contracts';
import type { Language } from '@/lib/problems/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LANGUAGES: Language[] = ['javascript', 'java'];

export async function POST(request: Request): Promise<NextResponse<RunResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        language: 'javascript',
        status: 'error',
        summary: 'The request body is not valid JSON.',
        results: [],
        passed: 0,
        total: 0,
        logs: [],
        error: 'Invalid request body.',
      },
      { status: 400 },
    );
  }

  const input = body as Partial<{ problemSlug: string; language: Language; code: string }>;
  if (typeof input.problemSlug !== 'string' || !input.problemSlug) {
    return NextResponse.json(
      { ok: false, language: 'javascript', status: 'error', summary: 'Missing problem.', results: [], passed: 0, total: 0, logs: [], error: 'Missing problemSlug.' },
      { status: 400 },
    );
  }
  if (!input.language || !LANGUAGES.includes(input.language)) {
    return NextResponse.json(
      { ok: false, language: 'javascript', status: 'error', summary: 'Unsupported language.', results: [], passed: 0, total: 0, logs: [], error: 'Unsupported language.' },
      { status: 400 },
    );
  }
  if (typeof input.code !== 'string' || !input.code.trim()) {
    return NextResponse.json(
      { ok: false, language: input.language, status: 'error', summary: 'There is no code to run.', results: [], passed: 0, total: 0, logs: [], error: 'Empty code.' },
      { status: 400 },
    );
  }

  const problem = getProblem(input.problemSlug);
  if (!problem) {
    return NextResponse.json(
      { ok: false, language: input.language, status: 'error', summary: 'Problem not found.', results: [], passed: 0, total: 0, logs: [], error: 'Unknown problem.' },
      { status: 404 },
    );
  }

  const tests = problem.runtime.tests;

  if (input.language === 'java') {
    return NextResponse.json({
      ok: false,
      language: 'java',
      status: 'unsupported',
      summary:
        'Java execution is not configured on this machine. The site will not run Java without a sandbox service.',
      results: [],
      passed: 0,
      total: tests.length,
      logs: [],
      error:
        'Java needs an isolated execution service (container or Judge0). See Settings → Execution for the setup steps.',
    });
  }

  if (tests.length === 0) {
    return NextResponse.json({
      ok: false,
      language: input.language,
      status: 'unsupported',
      summary: 'This imported question has no test cases configured.',
      results: [],
      passed: 0,
      total: 0,
      logs: [],
      error: 'Add test cases to this question before running it.',
    });
  }

  const started = Date.now();
  const run = runJavaScriptTests(input.code, problem.runtime.functionName, tests);
  const passed = run.results.filter((r) => r.status === 'passed').length;
  const failed = run.results.filter((r) => r.status === 'failed').length;
  const errors = run.results.filter((r) => r.status === 'error' || r.status === 'timeout').length;

  const summary = run.codeError
    ? run.codeError
    : passed === run.results.length && run.results.length > 0
      ? `All ${passed} tests passed in ${Date.now() - started} ms.`
      : `${passed}/${run.results.length} passed · ${failed} failed · ${errors} error${errors === 1 ? '' : 's'}.`;

  return NextResponse.json({
    ok: passed === run.results.length && run.results.length > 0,
    language: 'javascript',
    status: 'completed',
    summary,
    results: run.results,
    passed,
    total: run.results.length,
    logs: run.logs,
    error: run.codeError,
  });
}
