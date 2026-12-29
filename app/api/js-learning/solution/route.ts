import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { solutions } from '@/lib/javascript/solutions';

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const body = await request.json().catch(() => null) as { id?: unknown } | null;
  if (!body || typeof body.id !== 'string' || !Object.hasOwn(solutions, body.id)) {
    return NextResponse.json({ error: 'Unknown exercise.' }, { status: 404 });
  }
  return NextResponse.json({ solution: solutions[body.id] });
}
