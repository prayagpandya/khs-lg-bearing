import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';
import { Brand } from '../../../../server/models/Brand.js';
import { isAdminRequest } from '../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

const DEFAULT_BRANDS = [
  { id: 'khs-lg', name: 'KHS-LG', country: 'India', partnershipRole: 'Proprietary Brand', isDefault: true },
  { id: 'iko', name: 'IKO', country: 'Japan', partnershipRole: 'Star Distributor', isDefault: true },
  { id: 'won-st', name: 'WON ST', country: 'South Korea', partnershipRole: 'Star Distributor', isDefault: true },
  { id: 'stieber', name: 'STIEBER', country: 'Germany', partnershipRole: 'Sole Distributor in India', isDefault: true },
  { id: 'tpi', name: 'TPI', country: 'Taiwan', partnershipRole: 'Group Network Supply', isDefault: true },
  { id: 'hiwin', name: 'HIWIN', country: 'Taiwan', partnershipRole: 'Group Network Supply', isDefault: true }
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function GET() {
  try {
    await connectDB();
    const count = await Brand.countDocuments();
    if (count === 0) {
      await Brand.insertMany(DEFAULT_BRANDS, { ordered: false }).catch(() => {});
    }
    const brands = await Brand.find({}).sort({ isDefault: -1, createdAt: 1, name: 1 }).lean();
    return NextResponse.json({ brands });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch brands' },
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
    const body = await req.json().catch(() => ({}));
    const name = String(body?.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Brand name is required' }, { status: 400 });
    }
    const id = slugify(String(body?.id || name)) || `brand-${Date.now()}`;
    const existing = await Brand.findOne({
      $or: [{ id }, { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }]
    });
    if (existing) {
      return NextResponse.json(
        { error: `Brand "${existing.name}" already exists` },
        { status: 409 }
      );
    }

    const created = await Brand.create({
      id,
      name,
      country: String(body?.country || '').trim(),
      partnershipRole: String(body?.partnershipRole || '').trim(),
      isDefault: false
    });

    return NextResponse.json({ brand: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create brand' },
      { status: 500 }
    );
  }
}
