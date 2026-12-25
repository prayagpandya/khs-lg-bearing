import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';
import { Category } from '../../../../server/models/Category.js';
import { isAdminRequest } from '../../../lib/adminAuth';
import { syncCatalogSnapshot } from '../../../lib/catalogSnapshot';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const brand = searchParams.get('brand');
    const filter: Record<string, unknown> = {};
    if (brand && brand !== 'all') {
      if (brand === 'KHS-LG') {
        filter.$or = [{ brand: 'KHS-LG' }, { brand: { $exists: false } }, { brand: '' }];
      } else {
        filter.brand = brand;
      }
    }
    const categories = await Category.find(filter).sort({ code: 1 }).lean();
    return NextResponse.json({ categories });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const {
      id,
      name,
      code,
      brand = 'KHS-LG',
      description = '',
      subcategories = []
    } = await req.json().catch(() => ({}));
    if (!id || !name || !code) {
      return NextResponse.json(
        { error: 'id, name, and code are required' },
        { status: 400 }
      );
    }
    const existing = await Category.findOne({ id });
    if (existing) {
      return NextResponse.json(
        { error: `Category "${id}" already exists` },
        { status: 409 }
      );
    }
    const created = await Category.create({
      id,
      name,
      code,
      brand: String(brand || 'KHS-LG').trim(),
      description: String(description || '').trim().slice(0, 110),
      subcategories
    });
    await syncCatalogSnapshot();
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create category' },
      { status: 500 }
    );
  }
}
