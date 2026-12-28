import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'PDF file is required' }, { status: 400 });
    }

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return NextResponse.json({ error: 'Only .pdf files are allowed' }, { status: 400 });
    }

    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: 'PDF file must be 25 MB or smaller' },
        { status: 400 }
      );
    }

    const baseName = file.name
      .replace(/\.pdf$/i, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'brochure';
    const fileName = `${baseName}-${Date.now()}.pdf`;

    const brochuresDir = path.join(process.cwd(), 'public', 'assets', 'brochures');
    fs.mkdirSync(brochuresDir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(path.join(brochuresDir, fileName), buffer);

    return NextResponse.json({
      pdfUrl: `/assets/brochures/${fileName}`,
      pdfFileName: file.name,
      pdfTitle: file.name.replace(/\.pdf$/i, '')
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to upload PDF' },
      { status: 500 }
    );
  }
}
