import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getMongoClient } from '@/lib/db/mongodb';
import type { SolutionRun } from '@/lib/progress/types';

export const runtime = 'nodejs';

function validRun(value: unknown): value is SolutionRun {
  if (!value || typeof value !== 'object') return false;
  const run = value as Partial<SolutionRun>;
  return typeof run.problemId === 'string' &&
    (run.language === 'javascript' || run.language === 'java') &&
    typeof run.durationMs === 'number' && Number.isFinite(run.durationMs) && run.durationMs >= 0 &&
    typeof run.passed === 'number' && Number.isFinite(run.passed) &&
    typeof run.total === 'number' && Number.isFinite(run.total) &&
    typeof run.success === 'boolean' && typeof run.completedAt === 'string';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { run?: unknown };
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    if (!validRun(body.run)) {
      return NextResponse.json({ error: 'Invalid run record.' }, { status: 400 });
    }
    const db = (await getMongoClient()).db(process.env.MONGODB_DATABASE ?? 'dsa_code');
    await db.collection('solution_runs').insertOne({ userId, ...body.run, savedAt: new Date() });
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch (error) {
    console.error('Unable to save solution run:', error);
    return NextResponse.json({ error: 'Persistence service unavailable.' }, { status: 503 });
  }
}

export async function DELETE() {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    const db = (await getMongoClient()).db(process.env.MONGODB_DATABASE ?? 'dsa_code');
    await db.collection('solution_runs').deleteMany({ userId });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('Unable to delete solution run history:', error);
    return NextResponse.json({ error: 'Persistence service unavailable.' }, { status: 503 });
  }
}
