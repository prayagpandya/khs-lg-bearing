import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { Product } from '../../../../../server/models/Product.js';
import { isAdminRequest } from '../../../../lib/adminAuth';
import { syncCatalogSnapshot } from '../../../../lib/catalogSnapshot';

export const dynamic = 'force-dynamic';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const { id } = await Promise.resolve(context.params);
    const updates = await req.json().catch(() => ({}));
    delete updates._id;
    if (updates.subcategoryId === undefined || updates.subcategoryId === null) {
      updates.subcategoryId = '';
    }
    if (updates.subcategoryName === undefined || updates.subcategoryName === null) {
      updates.subcategoryName = '';
    }
    const updated = await Product.findOneAndUpdate({ id }, updates, {
      new: true,
      runValidators: true
    }).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    await syncCatalogSnapshot();
    return NextResponse.json({ product: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const { id } = await Promise.resolve(context.params);
    const deleted = await Product.findOneAndDelete({ id }).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    await syncCatalogSnapshot();
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete product' },
      { status: 500 }
    );
  }
}
