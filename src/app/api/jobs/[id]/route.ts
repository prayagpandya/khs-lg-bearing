import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { JobOpening } from '../../../../../server/models/JobOpening.js';
import { isAdminRequest } from '../../../../lib/adminAuth';
import { syncCatalogSnapshot } from '../../../../lib/catalogSnapshot';

export const dynamic = 'force-dynamic';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));

    const updateFields: Record<string, unknown> = {};
    if (body?.title !== undefined) updateFields.title = String(body.title).trim();
    if (body?.location !== undefined) updateFields.location = String(body.location).trim() || 'Mumbai HO';
    if (body?.department !== undefined) updateFields.department = String(body.department).trim();
    if (body?.type !== undefined) updateFields.type = String(body.type).trim() || 'Full Time';
    if (body?.overview !== undefined) updateFields.overview = String(body.overview).trim();
    if (Array.isArray(body?.responsibilities)) {
      updateFields.responsibilities = body.responsibilities
        .map((r: unknown) => String(r).trim())
        .filter(Boolean);
    }
    if (Array.isArray(body?.requirements)) {
      updateFields.requirements = body.requirements
        .map((r: unknown) => String(r).trim())
        .filter(Boolean);
    }
    if (typeof body?.isActive === 'boolean') {
      updateFields.isActive = body.isActive;
    }

    const updated = await JobOpening.findOneAndUpdate(
      { $or: [{ id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : undefined }].filter((q) => Object.values(q)[0] !== undefined) },
      { $set: updateFields },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Job opening not found' }, { status: 404 });
    }

    await syncCatalogSnapshot();
    return NextResponse.json({ job: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update job opening' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const { id } = await context.params;
    const deleted = await JobOpening.findOneAndDelete({
      $or: [{ id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : undefined }].filter((q) => Object.values(q)[0] !== undefined)
    });

    if (!deleted) {
      return NextResponse.json({ error: 'Job opening not found' }, { status: 404 });
    }

    await syncCatalogSnapshot();
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete job opening' },
      { status: 500 }
    );
  }
}
