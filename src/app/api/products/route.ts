import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';
import { Product } from '../../../../server/models/Product.js';
import { isAdminRequest } from '../../../lib/adminAuth';
import { syncCatalogSnapshot } from '../../../lib/catalogSnapshot';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const brand = searchParams.get('brand');
    const search = searchParams.get('search');

    const filter: Record<string, unknown> = {};
    if (category && category !== 'all') {
      filter.categoryId = category;
    }
    if (brand && brand !== 'all') {
      if (brand === 'KHS-LG') {
        filter.$or = [{ brand: 'KHS-LG' }, { brand: { $exists: false } }, { brand: '' }];
      } else {
        filter.brand = brand;
      }
    }
    if (search && search.trim()) {
      const q = search.trim();
      const searchCond = [
        { name: { $regex: q, $options: 'i' } },
        { code: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { categoryName: { $regex: q, $options: 'i' } },
        { subcategoryName: { $regex: q, $options: 'i' } },
        { series: { $regex: q, $options: 'i' } }
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or as Record<string, unknown>[] }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const products = await Product.find(filter).sort({ categoryId: 1, name: 1 }).lean();
    return NextResponse.json({ products });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch products' },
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
    const data = await req.json().catch(() => ({}));
    if (!data?.id || !data?.name || !data?.code || !data?.categoryId) {
      return NextResponse.json(
        { error: 'id, name, code, and categoryId are required' },
        { status: 400 }
      );
    }
    const existing = await Product.findOne({ id: data.id });
    if (existing) {
      return NextResponse.json(
        { error: `Product with id "${data.id}" already exists` },
        { status: 409 }
      );
    }
    const created = await Product.create({
      ...data,
      subcategoryId: typeof data.subcategoryId === 'string' ? data.subcategoryId : '',
      subcategoryName: typeof data.subcategoryName === 'string' ? data.subcategoryName : ''
    });
    await syncCatalogSnapshot();
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create product' },
      { status: 500 }
    );
  }
}
