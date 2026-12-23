import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';
import { Candidate, CANDIDATE_STATUSES } from '../../../../server/models/Candidate.js';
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
    if (status && status !== 'all' && CANDIDATE_STATUSES.includes(status)) {
      filter.status = status;
    }
    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { mobile: { $regex: q, $options: 'i' } },
        { location: { $regex: q, $options: 'i' } },
        { qualification: { $regex: q, $options: 'i' } },
        { jobTitle: { $regex: q, $options: 'i' } },
        { currentCompany: { $regex: q, $options: 'i' } }
      ];
    }

    const candidates = await Candidate.find(filter)
      .select('-cvData')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ candidates });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch candidates' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const data = await req.json().catch(() => ({}));

    const fullName = String(data?.fullName ?? '').trim();
    const mobile = String(data?.mobile ?? '')
      .trim()
      .replace(/[^\d+\s-]/g, '');
    const email = String(data?.email ?? '').trim().toLowerCase();
    const location = String(data?.location ?? '').trim();
    const qualification = String(data?.qualification ?? '').trim();
    const experience = String(data?.experience ?? '').trim();
    const currentCompany = String(data?.currentCompany ?? '').trim();
    const resumeLink = String(data?.resumeLink ?? '').trim();
    const cvFileName = String(data?.cvFileName ?? '').trim();
    const cvMimeType = String(data?.cvMimeType ?? 'application/pdf').trim();
    const cvData = String(data?.cvData ?? '').trim();
    const message = String(data?.message ?? '').trim();
    const jobId = String(data?.jobId ?? '').trim();
    const jobTitle = String(data?.jobTitle ?? '').trim();
    const department = String(data?.department ?? '').trim();

    if (!fullName || !mobile || !email || !jobTitle) {
      return NextResponse.json(
        { error: 'fullName, mobile, email, and jobTitle are required' },
        { status: 400 }
      );
    }

    const created = await Candidate.create({
      fullName,
      mobile,
      email,
      location,
      qualification,
      experience,
      currentCompany,
      resumeLink,
      cvFileName,
      cvMimeType,
      cvData,
      message,
      jobId,
      jobTitle,
      department,
      status: 'applied',
      notes: ''
    });

    const safeCandidate = created.toObject();
    delete safeCandidate.cvData;

    return NextResponse.json({ candidate: safeCandidate }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to submit application' },
      { status: 500 }
    );
  }
}
