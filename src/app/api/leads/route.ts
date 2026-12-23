import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';
import { Lead, LEAD_STATUSES } from '../../../../server/models/Lead.js';
import { isAdminRequest } from '../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const filter: Record<string, unknown> = {};
    if (status && status !== 'all' && LEAD_STATUSES.includes(status)) {
      filter.status = status;
    }
    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { companyName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { mobile: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } },
        { productName: { $regex: q, $options: 'i' } },
        { brochureTitle: { $regex: q, $options: 'i' } }
      ];
    }

    const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ leads });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const data = await req.json().catch(() => ({}));

    const fullName = String(data?.fullName ?? '').trim();
    const companyName = String(data?.companyName ?? '').trim();
    const designation = String(data?.designation ?? '').trim();
    const email = String(data?.email ?? '').trim().toLowerCase();
    const mobile = String(data?.mobile ?? '')
      .trim()
      .replace(/[^\d+\s-]/g, '');
    const city = String(data?.city ?? '').trim();
    const message = String(data?.message ?? '').trim();
    const productId = String(data?.productId ?? '').trim();
    const productName = String(data?.productName ?? data?.brochureTitle ?? '').trim();
    const brochureTitle = String(data?.brochureTitle ?? productName).trim();
    const source =
      data?.source === 'catalogue_brochure' ? 'catalogue_brochure' : 'product_brochure';

    if (!fullName || !companyName || !email || !mobile || !city || !productName) {
      return NextResponse.json(
        {
          error:
            'fullName, companyName, email, mobile, city, and productName are required'
        },
        { status: 400 }
      );
    }

    const created = await Lead.create({
      fullName,
      companyName,
      designation,
      email,
      mobile,
      city,
      message,
      productId,
      productName,
      brochureTitle,
      source,
      status: 'new',
      notes: ''
    });

    return NextResponse.json({ lead: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save lead' },
      { status: 500 }
    );
  }
}
