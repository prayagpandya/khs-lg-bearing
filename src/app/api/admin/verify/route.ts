import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }
  return NextResponse.json({ valid: true });
}
