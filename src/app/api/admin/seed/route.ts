import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { Product } from '../../../../../server/models/Product.js';
import { Category } from '../../../../../server/models/Category.js';
import { isAdminRequest } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));
    const products = Array.isArray(body?.products) ? body.products : [];
    const categories = Array.isArray(body?.categories) ? body.categories : [];

    let catUpserts = 0;
    for (const cat of categories) {
      await Category.findOneAndUpdate(
        { id: cat.id },
        {
          id: cat.id,
          name: cat.name,
          code: cat.code,
          brand: String(cat.brand || 'KHS-LG').trim(),
          description: String(cat.description || '').trim().slice(0, 110),
          subcategories: cat.subcategories || []
        },
        { upsert: true, new: true }
      );
      catUpserts++;
    }

    let prodUpserts = 0;
    for (const prod of products) {
      await Product.findOneAndUpdate({ id: prod.id }, prod, {
        upsert: true,
        new: true
      });
      prodUpserts++;
    }

    return NextResponse.json({
      ok: true,
      categoriesSynced: catUpserts,
      productsSynced: prodUpserts
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Seed failed' },
      { status: 500 }
    );
  }
}
