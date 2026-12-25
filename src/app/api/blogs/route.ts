import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '../../../../server/db.js';
import { BlogPost } from '../../../../server/models/BlogPost.js';
import { isAdminRequest } from '../../../lib/adminAuth';
import { blogPosts as initialBlogPosts } from '../../../data/blog';

export const dynamic = 'force-dynamic';

function slugifyBlog(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function ensureSeededBlogs() {
  const count = await BlogPost.countDocuments();
  if (count === 0 && initialBlogPosts.length > 0) {
    await BlogPost.insertMany(
      initialBlogPosts.map((b) => ({
        ...b,
        isPublished: true
      }))
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeededBlogs();

    const { searchParams } = new URL(req.url);
    const publishedOnly = searchParams.get('published') === 'true';
    const filter = publishedOnly ? { isPublished: true } : {};

    const blogs = await BlogPost.find(filter).sort({ date: -1, createdAt: -1 }).lean();
    return NextResponse.json({ blogs });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch blogs' },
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
    await ensureSeededBlogs();

    const body = await req.json().catch(() => ({}));
    const title = String(body?.title ?? '').trim();
    const category = String(body?.category ?? 'Engineering').trim() || 'Engineering';
    const date = String(body?.date ?? new Date().toISOString().slice(0, 10)).trim();
    const author = String(body?.author ?? 'KHS-LG').trim() || 'KHS-LG';
    const readTime = String(body?.readTime ?? '5 min read').trim() || '5 min read';
    const excerpt = String(body?.excerpt ?? '').trim();
    const image = String(body?.image ?? '').trim();
    const tags = Array.isArray(body?.tags)
      ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
      : [];
    const content = Array.isArray(body?.content) ? body.content : [];
    const isPublished = body?.isPublished !== false;

    if (!title || !excerpt) {
      return NextResponse.json(
        { error: 'Title and excerpt are required.' },
        { status: 400 }
      );
    }

    let slug = slugifyBlog(String(body?.slug || title));
    if (!slug) slug = `blog-${Date.now()}`;
    const existing = await BlogPost.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const created = await BlogPost.create({
      slug,
      title,
      category,
      date,
      author,
      readTime,
      excerpt,
      tags,
      image,
      content,
      isPublished
    });

    return NextResponse.json({ blog: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create blog post' },
      { status: 500 }
    );
  }
}
