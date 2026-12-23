import { NextResponse } from 'next/server';
import type { LanguageAvailability } from '@/lib/execution/contracts';

export const runtime = 'nodejs';

export async function GET(): Promise<NextResponse<{ engines: LanguageAvailability[] }>> {
  const engines: LanguageAvailability[] = [
    {
      language: 'javascript',
      available: true,
      reason: 'Runs in a fresh V8 context on this server.',
      detail:
        'No filesystem, network, host objects or dynamic code generation. Wall-clock timeout 1.5 s per test. This stops mistakes, not a determined attacker: use a container or Judge0 for public deployments.',
    },
    {
      language: 'java',
      available: false,
      reason: 'No Java runtime or sandbox service is configured on this machine.',
      detail:
        'Java is intentionally not executed on the app server. Set up an isolated service and connect it to /api/run before enabling the Run button.',
    },
  ];
  return NextResponse.json({ engines });
}
