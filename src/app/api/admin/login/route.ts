import { NextRequest, NextResponse } from 'next/server';
import { createAdminToken, verifyPassword } from '../../../../lib/adminAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!verifyPassword(body?.password)) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }
    const token = createAdminToken();
    return NextResponse.json({ token });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
