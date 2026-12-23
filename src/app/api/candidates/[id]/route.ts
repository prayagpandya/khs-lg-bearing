import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { Candidate, CANDIDATE_STATUSES } from '../../../../../server/models/Candidate.js';
import { isAdminRequest } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));
    const updates: Record<string, unknown> = {};

    if (body?.status !== undefined) {
      const nextStatus = String(body.status).trim();
      if (!CANDIDATE_STATUSES.includes(nextStatus)) {
        return NextResponse.json(
          { error: `Invalid candidate status: ${nextStatus}` },
          { status: 400 }
        );
      }
      updates.status = nextStatus;
    }

    if (body?.notes !== undefined) {
      updates.notes = String(body.notes).trim();
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'No valid fields provided to update' },
        { status: 400 }
      );
    }

    const updated = await Candidate.findByIdAndUpdate(params.id, updates, {
      new: true,
      runValidators: true
    })
      .select('-cvData')
      .lean();

    if (!updated) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    return NextResponse.json({ candidate: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update candidate' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const deleted = await Candidate.findByIdAndDelete(params.id).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id: params.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete candidate' },
      { status: 500 }
    );
  }
}
