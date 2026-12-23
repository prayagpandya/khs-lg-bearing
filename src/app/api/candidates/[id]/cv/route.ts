import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../../server/db.js';
import { Candidate } from '../../../../../../server/models/Candidate.js';
import { isAdminRequest } from '../../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const candidate = await Candidate.findById(params.id)
      .select('fullName cvFileName cvMimeType cvData')
      .lean();

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    const raw = (candidate as { cvData?: string }).cvData || '';
    if (!raw) {
      return NextResponse.json(
        { error: 'No CV PDF uploaded for this candidate' },
        { status: 404 }
      );
    }

    const base64 = raw.includes(',') ? raw.split(',')[1] : raw;
    const buffer = Buffer.from(base64, 'base64');
    const fileName =
      (candidate as { cvFileName?: string }).cvFileName ||
      `${(candidate as { fullName?: string }).fullName || 'candidate'}-CV.pdf`;
    const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type':
          (candidate as { cvMimeType?: string }).cvMimeType || 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeFileName}"`,
        'Content-Length': String(buffer.length)
      }
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to download CV' },
      { status: 500 }
    );
  }
}
