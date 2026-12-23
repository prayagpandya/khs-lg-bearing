import { NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ ok: true, db: 'khs_lg_db' });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'DB connection failed' },
      { status: 500 }
    );
  }
}
