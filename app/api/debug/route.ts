import { NextResponse } from 'next/server';
import { getProblem } from '@/lib/problems/registry';
import { debugJavaScript } from '@/lib/debug/run';
import type { DebugSession } from '@/lib/debug/types';
import type { Language } from '@/lib/problems/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LANGUAGES: Language[] = ['javascript', 'java'];

function failure(status: DebugSession['status'], message: string, language: Language): DebugSession {
  return {
    status,
    steps: [],
    logs: [],
    error: message,
    errorLine: null,
    functionName: '',
    argsPreview: '',
    durationMs: 0,
    language,
  };
}

export async function POST(request: Request): Promise<NextResponse<DebugSession>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(failure('error', 'The request body is not valid JSON.', 'javascript'), { status: 400 });
  }

  const input = body as Partial<{ problemSlug: string; language: Language; code: string; args: unknown[] }>;

  if (typeof input.problemSlug !== 'string' || !input.problemSlug) {
    return NextResponse.json(failure('error', 'Missing problem.', 'javascript'), { status: 400 });
  }
  if (!input.language || !LANGUAGES.includes(input.language)) {
    return NextResponse.json(failure('error', 'Unsupported language.', 'javascript'), { status: 400 });
  }
  if (typeof input.code !== 'string' || !input.code.trim()) {
    return NextResponse.json(failure('error', 'There is no code to debug.', input.language), { status: 400 });
  }

  const problem = getProblem(input.problemSlug);
  if (!problem) {
    return NextResponse.json(failure('error', 'Problem not found.', input.language), { status: 404 });
  }

  if (input.language === 'java') {
    return NextResponse.json(
      failure(
        'unsupported',
        'Java debugging needs an isolated JVM with source-level debugger support (JPDA/JDI). This machine has no JDK and no debugger service, so Java code can be edited and studied here but not stepped through. Use JavaScript to use the debugger.',
        'java',
      ),
    );
  }

  const args = Array.isArray(input.args) ? input.args : [];
  const session = debugJavaScript(input.code, problem.runtime.functionName, args);
  return NextResponse.json(session);
}
