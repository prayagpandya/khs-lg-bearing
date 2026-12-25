import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { Product } from '../../../../../server/models/Product.js';
import { Category } from '../../../../../server/models/Category.js';
import { JobOpening } from '../../../../../server/models/JobOpening.js';
import { Department } from '../../../../../server/models/Department.js';
import { isAdminRequest } from '../../../../lib/adminAuth';
import { readCatalogSnapshot, syncCatalogSnapshot } from '../../../../lib/catalogSnapshot';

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
    const snapshot = readCatalogSnapshot();

    const categories =
      Array.isArray(body?.categories) && body.categories.length > 0
        ? body.categories
        : snapshot.categories;
    const products =
      Array.isArray(body?.products) && body.products.length > 0
        ? body.products
        : snapshot.products;
    const jobs =
      Array.isArray(body?.jobs) && body.jobs.length > 0 ? body.jobs : snapshot.jobs;
    const departments =
      Array.isArray(body?.departments) && body.departments.length > 0
        ? body.departments
        : snapshot.departments;

    let catUpserts = 0;
    for (const cat of categories) {
      if (!cat?.id) continue;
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
      if (!prod?.id) continue;
      await Product.findOneAndUpdate({ id: prod.id }, prod, {
        upsert: true,
        new: true
      });
      prodUpserts++;
    }

    let jobUpserts = 0;
    for (const job of jobs) {
      if (!job?.id) continue;
      await JobOpening.findOneAndUpdate({ id: job.id }, job, {
        upsert: true,
        new: true
      });
      jobUpserts++;
    }

    let deptUpserts = 0;
    for (const dept of departments) {
      if (!dept?.id) continue;
      await Department.findOneAndUpdate({ id: dept.id }, dept, {
        upsert: true,
        new: true
      });
      deptUpserts++;
    }

    await syncCatalogSnapshot();

    return NextResponse.json({
      ok: true,
      categoriesSynced: catUpserts,
      productsSynced: prodUpserts,
      jobsSynced: jobUpserts,
      departmentsSynced: deptUpserts
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Seed failed' },
      { status: 500 }
    );
  }
}
