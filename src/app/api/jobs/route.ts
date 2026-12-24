import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';
import { JobOpening } from '../../../../server/models/JobOpening.js';
import { isAdminRequest } from '../../../lib/adminAuth';
import { jobs as staticJobs } from '../../../data/jobs';

export const dynamic = 'force-dynamic';

function slugifyJobId(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function ensureSeededJobs() {
  const count = await JobOpening.countDocuments();
  if (count === 0 && staticJobs.length > 0) {
    await JobOpening.insertMany(
      staticJobs.map((j) => ({
        id: j.id,
        title: j.title,
        location: j.location,
        department: j.department,
        type: j.type,
        overview: j.overview,
        responsibilities: j.responsibilities,
        requirements: j.requirements,
        isActive: true
      }))
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeededJobs();

    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get('active') === 'true';
    const filter = activeOnly ? { isActive: true } : {};

    const jobs = await JobOpening.find(filter).sort({ createdAt: 1 }).lean();
    return NextResponse.json({ jobs });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch job openings' },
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
    await ensureSeededJobs();

    const body = await req.json().catch(() => ({}));
    const title = String(body?.title ?? '').trim();
    const location = String(body?.location ?? 'Mumbai HO').trim() || 'Mumbai HO';
    const department = String(body?.department ?? '').trim();
    const type = String(body?.type ?? 'Full Time').trim() || 'Full Time';
    const overview = String(body?.overview ?? '').trim();
    const responsibilities = Array.isArray(body?.responsibilities)
      ? body.responsibilities.map((r: unknown) => String(r).trim()).filter(Boolean)
      : [];
    const requirements = Array.isArray(body?.requirements)
      ? body.requirements.map((r: unknown) => String(r).trim()).filter(Boolean)
      : [];
    const isActive = body?.isActive !== false;

    if (!title || !department || !overview) {
      return NextResponse.json(
        { error: 'Title, department, and overview are required.' },
        { status: 400 }
      );
    }

    let id = slugifyJobId(String(body?.id || title));
    if (!id) id = `job-${Date.now()}`;
    const existing = await JobOpening.findOne({ id });
    if (existing) {
      id = `${id}-${Date.now().toString().slice(-4)}`;
    }

    const created = await JobOpening.create({
      id,
      title,
      location,
      department,
      type,
      overview,
      responsibilities,
      requirements,
      isActive
    });

    return NextResponse.json({ job: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create job opening' },
      { status: 500 }
    );
  }
}
