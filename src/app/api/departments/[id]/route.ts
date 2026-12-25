import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { Department } from '../../../../../server/models/Department.js';
import { isAdminRequest } from '../../../../lib/adminAuth';
import { syncCatalogSnapshot } from '../../../../lib/catalogSnapshot';

export const dynamic = 'force-dynamic';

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
    const deleted = await Department.findOneAndDelete({
      $or: [
        { id },
        { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : undefined }
      ].filter((q) => Object.values(q)[0] !== undefined)
    });

    if (!deleted) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    await syncCatalogSnapshot();
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete department' },
      { status: 500 }
    );
  }
}
