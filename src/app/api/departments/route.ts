import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';
import { Department } from '../../../../server/models/Department.js';
import { isAdminRequest } from '../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

const DEFAULT_DEPARTMENTS = [
  'Sales',
  'Technical Sales',
  'Sales / Telecalling',
  'Marketing',
  'Operations',
  'Research and Development',
  'Accounts',
  'Human Resources',
  'Management'
];

function slugifyDept(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function ensureDefaultDepartments() {
  const count = await Department.countDocuments();
  if (count === 0) {
    await Department.insertMany(
      DEFAULT_DEPARTMENTS.map((name) => ({
        id: slugifyDept(name),
        name
      }))
    );
  }
}

export async function GET() {
  try {
    await connectDB();
    await ensureDefaultDepartments();
    const departments = await Department.find({}).sort({ name: 1 }).lean();
    return NextResponse.json({ departments });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch departments' },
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
    await ensureDefaultDepartments();
    const body = await req.json().catch(() => ({}));
    const name = String(body?.name ?? '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Department name is required.' }, { status: 400 });
    }

    const id = slugifyDept(name) || `dept-${Date.now()}`;
    const existing = await Department.findOne({
      $or: [{ id }, { name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } }]
    });
    if (existing) {
      return NextResponse.json(
        { error: `Department "${name}" already exists.` },
        { status: 409 }
      );
    }

    const created = await Department.create({ id, name });
    return NextResponse.json({ department: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create department' },
      { status: 500 }
    );
  }
}
