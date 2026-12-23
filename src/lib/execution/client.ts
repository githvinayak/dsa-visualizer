import type { RunResponse } from '@/lib/execution/contracts';
import type { Language } from '@/lib/problems/types';

export async function runTests(
  problemSlug: string,
  language: Language,
  code: string,
): Promise<RunResponse> {
  const response = await fetch('/api/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problemSlug, language, code }),
  });
  const payload = (await response.json()) as RunResponse;
  if (!response.ok && payload.status !== 'unsupported') {
    return {
      ...payload,
      ok: false,
      summary: payload.summary || payload.error || 'The run request failed.',
    };
  }
  return payload;
}
