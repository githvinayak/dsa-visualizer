import type { DebugSession } from '@/lib/debug/types';
import type { Language } from '@/lib/problems/types';

export async function fetchDebugSession(
  problemSlug: string,
  language: Language,
  code: string,
  args: unknown[],
): Promise<DebugSession> {
  const response = await fetch('/api/debug', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problemSlug, language, code, args }),
  });
  const payload = (await response.json()) as DebugSession;
  if (!response.ok && payload && !payload.status) {
    return {
      status: 'error',
      steps: [],
      logs: [],
      error: 'The debug request failed. Check that the server is running and try again.',
      errorLine: null,
      functionName: '',
      argsPreview: '',
      durationMs: 0,
      language,
    };
  }
  return payload;
}
