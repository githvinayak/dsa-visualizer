import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getMongoClient } from '@/lib/db/mongodb';
import { sanitizeState } from '@/lib/progress/types';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const session = await auth();
    const id = session?.user?.id;
    if (!id) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    const db = (await getMongoClient()).db(process.env.MONGODB_DATABASE ?? 'dsa_code');
    const collection = db.collection<{ _id: string; state: unknown; updatedAt?: Date }>('learner_state');
    const document = await collection.findOne({ _id: id });
    return NextResponse.json({ state: document?.state ?? null });
  } catch (error) {
    console.error('Unable to load learner state:', error);
    return NextResponse.json({ error: 'Persistence service unavailable.' }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as { state?: unknown };
    const session = await auth();
    const id = session?.user?.id;
    if (!id) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    const state = sanitizeState(body.state);
    const db = (await getMongoClient()).db(process.env.MONGODB_DATABASE ?? 'dsa_code');
    await db.collection<{ _id: string; state: unknown; updatedAt?: Date }>('learner_state').updateOne(
      { _id: id },
      { $set: { state, updatedAt: new Date() } },
      { upsert: true },
    );
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error('Unable to save learner state:', error);
    return NextResponse.json({ error: 'Persistence service unavailable.' }, { status: 503 });
  }
}
