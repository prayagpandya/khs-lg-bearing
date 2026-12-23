import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { Lead, LEAD_STATUSES } from '../../../../../server/models/Lead.js';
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
      if (!LEAD_STATUSES.includes(nextStatus)) {
        return NextResponse.json(
          { error: `Invalid lead status: ${nextStatus}` },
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

    const updated = await Lead.findByIdAndUpdate(params.id, updates, {
      new: true,
      runValidators: true
    }).lean();

    if (!updated) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    return NextResponse.json({ lead: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update lead' },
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
    const deleted = await Lead.findByIdAndDelete(params.id).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id: params.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete lead' },
      { status: 500 }
    );
  }
}
