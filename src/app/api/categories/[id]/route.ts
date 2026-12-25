import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { Category } from '../../../../../server/models/Category.js';
import { isAdminRequest } from '../../../../lib/adminAuth';
import { syncCatalogSnapshot } from '../../../../lib/catalogSnapshot';

export const dynamic = 'force-dynamic';

export async function PUT(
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
    const updates = await req.json().catch(() => ({}));
    delete updates._id;
    const updated = await Category.findOneAndUpdate({ id: params.id }, updates, {
      new: true,
      runValidators: true
    }).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    await syncCatalogSnapshot();
    return NextResponse.json({ category: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update category' },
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
    const deleted = await Category.findOneAndDelete({ id: params.id }).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    await syncCatalogSnapshot();
    return NextResponse.json({ deleted: true, id: params.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete category' },
      { status: 500 }
    );
  }
}
