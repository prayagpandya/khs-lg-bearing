import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { Brand } from '../../../../../server/models/Brand.js';
import { Product } from '../../../../../server/models/Product.js';
import { Category } from '../../../../../server/models/Category.js';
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
    const body = await req.json().catch(() => ({}));
    const existing = await Brand.findOne({ id });
    if (!existing) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
    }

    const nextName = body?.name !== undefined ? String(body.name).trim() : existing.name;
    if (!nextName) {
      return NextResponse.json({ error: 'Brand name cannot be empty' }, { status: 400 });
    }

    const prevName = existing.name;
    const updated = await Brand.findOneAndUpdate(
      { id },
      {
        $set: {
          name: nextName,
          country: body?.country !== undefined ? String(body.country).trim() : existing.country,
          partnershipRole:
            body?.partnershipRole !== undefined
              ? String(body.partnershipRole).trim()
              : existing.partnershipRole
        }
      },
      { new: true }
    ).lean();

    if (prevName !== nextName) {
      await Promise.all([
        Product.updateMany({ brand: prevName }, { $set: { brand: nextName } }),
        Category.updateMany({ brand: prevName }, { $set: { brand: nextName } })
      ]);
      await syncCatalogSnapshot();
    }

    return NextResponse.json({ brand: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update brand' },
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
    const existing = await Brand.findOne({ id });
    if (!existing) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
    }

    const [prodCount, catCount] = await Promise.all([
      Product.countDocuments({ brand: existing.name }),
      Category.countDocuments({ brand: existing.name })
    ]);

    if (prodCount > 0 || catCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${existing.name}" because ${prodCount} product(s) and ${catCount} category/categories still use it.`
        },
        { status: 409 }
      );
    }

    await Brand.deleteOne({ id });
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete brand' },
      { status: 500 }
    );
  }
}
