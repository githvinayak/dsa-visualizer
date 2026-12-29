import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { exerciseChecks } from '@/lib/javascript/exercise-checks';
import { runJavaScriptTests } from '@/lib/execution/js-sandbox';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const body = await request.json().catch(() => null) as { id?: unknown; code?: unknown } | null;
  if (!body || typeof body.id !== 'string' || typeof body.code !== 'string' || body.code.length > 18000) {
    return NextResponse.json({ error: 'Invalid exercise or code.' }, { status: 400 });
  }
  const checks = Object.hasOwn(exerciseChecks, body.id) ? exerciseChecks[body.id] : undefined;
  if (!checks) return NextResponse.json({ error: 'This exercise uses the manual test checklist.' }, { status: 400 });
  const code = body.code + '\nfunction checkExercise(i) { switch(i) {\n'
    + checks.map((check, i) => `case ${i}: return (${check});`).join('\n') + '\n} }';
  const result = runJavaScriptTests(code, 'checkExercise', checks.map((_, i) => ({
    name: `Case ${i + 1}`, args: [i], expected: true,
  })));
  return NextResponse.json({ results: result.results, error: result.codeError });
}
