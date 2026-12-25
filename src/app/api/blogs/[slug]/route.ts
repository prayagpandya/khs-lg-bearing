import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../../server/db.js';
import { BlogPost } from '../../../../../server/models/BlogPost.js';
import { isAdminRequest } from '../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const { slug } = await context.params;
    const body = await req.json().catch(() => ({}));

    const updateFields: Record<string, unknown> = {};
    if (body?.title !== undefined) updateFields.title = String(body.title).trim();
    if (body?.category !== undefined) updateFields.category = String(body.category).trim();
    if (body?.date !== undefined) updateFields.date = String(body.date).trim();
    if (body?.author !== undefined) updateFields.author = String(body.author).trim() || 'KHS-LG';
    if (body?.readTime !== undefined) updateFields.readTime = String(body.readTime).trim() || '5 min read';
    if (body?.excerpt !== undefined) updateFields.excerpt = String(body.excerpt).trim();
    if (body?.image !== undefined) updateFields.image = String(body.image).trim();
    if (Array.isArray(body?.tags)) {
      updateFields.tags = body.tags.map((t: unknown) => String(t).trim()).filter(Boolean);
    }
    if (Array.isArray(body?.content)) {
      updateFields.content = body.content;
    }
    if (typeof body?.isPublished === 'boolean') {
      updateFields.isPublished = body.isPublished;
    }

    const updated = await BlogPost.findOneAndUpdate(
      {
        $or: [
          { slug },
          { _id: slug.match(/^[0-9a-fA-F]{24}$/) ? slug : undefined }
        ].filter((q) => Object.values(q)[0] !== undefined)
      },
      { $set: updateFields },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
    }

    return NextResponse.json({ blog: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update blog post' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing admin token' },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const { slug } = await context.params;
    const deleted = await BlogPost.findOneAndDelete({
      $or: [
        { slug },
        { _id: slug.match(/^[0-9a-fA-F]{24}$/) ? slug : undefined }
      ].filter((q) => Object.values(q)[0] !== undefined)
    });

    if (!deleted) {
      return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete blog post' },
      { status: 500 }
    );
  }
}
