import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BlogVisual } from '../components/sections/BlogCard';
import {
  ArticleBlock,
  blogPosts as initialBlogPosts,
  type BlogPost
} from '../data/blog';
import { MagneticButton } from '../components/ui/MagneticButton';
import { TechnicalLabel } from '../components/ui/SectionHeading';
import { useSeo } from '../hooks/useSeo';

function createAnchorId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function formatArticleDate(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function ArticleBlockRenderer({ block }: { block: ArticleBlock }) {
  if (block.type === 'heading') {
    if (block.level === 3) {
      return (
        <h3
          id={createAnchorId(block.text)}
          className="pt-4 font-display text-xl font-semibold uppercase tracking-wide text-signal heading-readable-shadow"
        >
          {block.text}
        </h3>
      );
    }
    return (
      <div className="pt-2">
        <h2
          id={createAnchorId(block.text)}
          className="font-display text-2xl font-bold uppercase leading-tight text-white heading-readable-shadow sm:text-3xl"
        >
          {block.text}
        </h2>
        <span className="mt-2.5 block h-0.5 w-12 bg-signal" aria-hidden />
      </div>
    );
  }

  if (block.type === 'paragraph') {
    return (
      <p className="max-w-[74ch] text-base leading-[1.85] text-steel-100 text-readable-shadow">
        {block.text}
      </p>
    );
  }

  if (block.type === 'quote') {
    return (
      <blockquote className="rounded-xl border border-white/10 border-l-4 border-l-signal bg-[#0B0F18]/90 px-6 py-5 font-display text-xl uppercase leading-snug text-steel-50 heading-readable-shadow">
        {block.text}
      </blockquote>
    );
  }

  if (block.type === 'table') {
    return (
      <div className="overflow-x-auto rounded-xl border border-white/15 bg-[#05070B]/90 shadow-lg">
        <table className="w-full min-w-[540px] border-collapse text-left">
          <thead className="bg-white/[0.06]">
            <tr className="border-b border-white/15 divide-x divide-white/10">
              {block.headers.map((header, idx) => (
                <th
                  key={`${header}-${idx}`}
                  className="px-4 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-tech text-signal"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="divide-x divide-white/10 even:bg-white/[0.02]">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="px-4 py-3.5 align-top text-sm leading-relaxed text-steel-100"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const ListTag = block.ordered ? 'ol' : 'ul';
  return (
    <ListTag
      className={`max-w-[74ch] space-y-2.5 pl-6 text-base leading-relaxed text-steel-100 text-readable-shadow ${
        block.ordered ? 'list-decimal marker:font-mono marker:text-signal' : 'list-disc marker:text-signal'
      }`}
    >
      {block.items.map((item, idx) => (
        <li key={`${idx}-${item.slice(0, 16)}`} className="pl-2">
          {item}
        </li>
      ))}
    </ListTag>
  );
}

interface ArticleSectionGroup {
  id: string;
  heading?: Extract<ArticleBlock, { type: 'heading' }>;
  blocks: ArticleBlock[];
}

function groupBlocksIntoSections(content: ArticleBlock[]): ArticleSectionGroup[] {
  const sections: ArticleSectionGroup[] = [];
  let current: ArticleSectionGroup = { id: 'intro', blocks: [] };

  for (const block of content) {
    if (block.type === 'heading' && block.level !== 3) {
      if (current.heading || current.blocks.length > 0) {
        sections.push(current);
      }
      current = {
        id: createAnchorId(block.text) || `section-${sections.length + 1}`,
        heading: block,
        blocks: []
      };
    } else {
      current.blocks.push(block);
    }
  }

  if (current.heading || current.blocks.length > 0) {
    sections.push(current);
  }

  return sections;
}

function TableOfContents({
  headings,
  activeId,
  onSelectHeading
}: {
  headings: Array<Extract<ArticleBlock, { type: 'heading' }>>;
  activeId: string;
  onSelectHeading: (id: string) => void;
}) {
  return (
    <aside className="lg:sticky lg:top-24 lg:h-fit">
      <div className="flex max-h-[calc(100vh-7.5rem)] flex-col rounded-2xl border border-white/12 bg-[#0B0F18]/90 p-5 shadow-xl">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-tech text-signal">
            <BookOpenIcon className="h-3.5 w-3.5" aria-hidden />
            Table of contents
          </p>
          <span className="font-mono text-[10px] text-steel-400">
            {headings.length}
          </span>
        </div>

        {headings.length > 0 ? (
          <ol className="mt-4 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {headings.map((heading, index) => {
              const id = createAnchorId(heading.text);
              const isActive = activeId === id;
              return (
                <li
                  key={`${heading.text}-${index}`}
                  className={heading.level === 3 ? 'pl-3' : ''}
                >
                  <button
                    type="button"
                    onClick={() => onSelectHeading(id)}
                    className={`group flex w-full items-start gap-2 rounded-lg border-l-2 px-2.5 py-2 text-left text-xs leading-relaxed transition-all ${
                      isActive
                        ? 'border-l-signal bg-signal/10 font-semibold text-signal'
                        : 'border-l-transparent text-steel-200 hover:border-l-white/30 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0 font-mono text-[10px] text-signal">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{heading.text}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mt-4 text-xs text-steel-400">
            Full technical article overview.
          </p>
        )}

        <div className="mt-4 border-t border-white/10 pt-3 flex items-center justify-between gap-2">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-tech text-steel-300 transition-colors hover:text-signal"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" aria-hidden />
            All articles
          </Link>
          <Link
            to="/contact"
            className="font-mono text-[10px] font-semibold uppercase tracking-tech text-signal hover:underline"
          >
            Get Quote &rarr;
          </Link>
        </div>
      </div>
    </aside>
  );
}

export function BlogArticle() {
  const { slug } = useParams();
  const [posts, setPosts] = useState<BlogPost[]>(initialBlogPosts);
  const [loaded, setLoaded] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/blogs?published=true')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.blogs)) {
          setPosts(data.blogs);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const post = useMemo(
    () => posts.find((item) => item.slug === slug),
    [posts, slug]
  );

  const headings = useMemo(
    () =>
      (post?.content || []).filter(
        (block): block is Extract<ArticleBlock, { type: 'heading' }> => block.type === 'heading'
      ),
    [post]
  );

  useEffect(() => {
    if (headings.length > 0) {
      setActiveHeadingId(createAnchorId(headings[0].text));
    } else {
      setActiveHeadingId('');
    }
  }, [slug, headings]);

  useSeo({
    title: post?.title ?? 'Article not found',
    description: post?.excerpt ?? 'This KHS-LG article could not be found.',
    path: `/blog/${slug ?? ''}`,
    structuredData: post
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          datePublished: post.date,
          author: { '@type': 'Organization', name: post.author },
          articleSection: post.category
        }
      : undefined
  });

  useEffect(() => {
    if (headings.length === 0) return;

    const updateActiveHeading = () => {
      let currentId = createAnchorId(headings[0].text);
      for (const h of headings) {
        const id = createAnchorId(h.text);
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) {
          currentId = id;
        }
      }
      setActiveHeadingId(currentId);
    };

    updateActiveHeading();
    window.addEventListener('scroll', updateActiveHeading, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveHeading);
  }, [headings]);

  const handleSelectHeading = (id: string) => {
    setActiveHeadingId(id);
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 104;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  if (!post && !loaded) {
    return (
      <main className="min-h-screen bg-[#05070B] px-5 pb-24 pt-40 text-center text-steel-300">
        Loading article...
      </main>
    );
  }

  if (!post) {
    return (
      <main className="min-h-screen bg-[#05070B] px-5 pb-24 pt-40 text-center">
        <TechnicalLabel code="404" className="justify-center">
          Article not found
        </TechnicalLabel>
        <h1 className="mt-6 font-display text-5xl font-bold uppercase text-steel-50">
          No such insight
        </h1>
        <Link
          to="/blog"
          className="mt-8 inline-block font-mono text-[10px] uppercase tracking-tech text-signal hover:underline"
        >
          Back to blog
        </Link>
      </main>
    );
  }

  const index = posts.findIndex((item) => item.slug === post.slug);
  const previous = posts[index + 1];
  const next = posts[index - 1];
  const related = posts
    .filter((item) => item.slug !== post.slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);

  const sections = groupBlocksIntoSections(post.content || []);

  return (
    <main className="bg-[#05070B]">
      {/* Compact Editorial Hero */}
      <header className="relative overflow-hidden border-b border-white/10 bg-[#05070B] pb-8 pt-24 sm:pb-10 sm:pt-28">
        <div
          className="industrial-grid pointer-events-none absolute inset-0 opacity-25"
          aria-hidden
        />
        <div className="relative mx-auto grid w-full max-w-[1480px] items-center gap-8 px-5 sm:px-8 lg:grid-cols-[1.25fr_0.95fr]">
          <div>
            <TechnicalLabel code={post.category}>
              {post.author} / {formatArticleDate(post.date)} / {post.readTime}
            </TechnicalLabel>
            <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.8rem)] font-bold uppercase leading-[0.95] text-white heading-readable-shadow">
              {post.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-steel-200 text-readable-shadow">
              {post.excerpt}
            </p>
            {post.tags && post.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-signal"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0B0F18]/80 p-2 shadow-2xl">
            <BlogVisual post={post} large />
          </div>
        </div>
      </header>

      {/* Sticky Side Navbar + Normal Page Scrolling Main Content */}
      <section className="relative py-8 lg:py-12">
        <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[290px_1fr] lg:items-start">
            <TableOfContents
              headings={headings}
              activeId={activeHeadingId}
              onSelectHeading={handleSelectHeading}
            />

            <article className="min-w-0 space-y-6">
                {sections.map((section, sIdx) => (
                  <div
                    key={`${section.id}-${sIdx}`}
                    className="rounded-2xl border border-white/10 bg-[#0B0F18]/80 p-6 sm:p-8 space-y-5"
                  >
                    {section.heading && <ArticleBlockRenderer block={section.heading} />}
                    {section.blocks.map((block, bIdx) => (
                      <ArticleBlockRenderer key={bIdx} block={block} />
                    ))}
                  </div>
                ))}

                {/* Bottom Engineering Inquiry Callout */}
                <div className="rounded-2xl border border-signal/40 bg-[#0B0F18]/90 p-7 sm:p-9">
                  <p className="font-mono text-[10px] uppercase tracking-tech text-signal">
                    Need the right component?
                  </p>
                  <h2 className="mt-2.5 font-display text-3xl font-bold uppercase leading-none text-white heading-readable-shadow">
                    Talk to the KHS-LG engineering team.
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-steel-200 text-readable-shadow">
                    Share your application, dimensions, or current failure pattern and we will help identify a suitable bearing or linear-motion solution.
                  </p>
                  <MagneticButton to="/contact" variant="primary" className="mt-6">
                    Request a Quote
                  </MagneticButton>
                </div>
              </article>
            </div>
          </div>
      </section>

      {/* Previous / Next & Related Articles */}
      <section className="border-t border-white/10 bg-[#080B12] py-10 lg:py-12">
        <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#0B0F18] p-6 sm:p-7">
              {previous ? (
                <Link to={`/blog/${previous.slug}`} className="group block">
                  <p className="font-mono text-[10px] uppercase tracking-tech text-steel-300">
                    <ArrowLeftIcon className="mr-2 inline h-3.5 w-3.5" aria-hidden />
                    Previous article
                  </p>
                  <p className="mt-3 font-display text-xl font-semibold uppercase text-white transition-colors group-hover:text-signal">
                    {previous.title}
                  </p>
                </Link>
              ) : (
                <p className="font-mono text-[10px] uppercase tracking-tech text-steel-400">
                  First article in archive
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0B0F18] p-6 text-left sm:p-7 sm:text-right">
              {next ? (
                <Link to={`/blog/${next.slug}`} className="group block">
                  <p className="font-mono text-[10px] uppercase tracking-tech text-steel-300">
                    Next article{' '}
                    <ArrowRightIcon className="ml-2 inline h-3.5 w-3.5" aria-hidden />
                  </p>
                  <p className="mt-3 font-display text-xl font-semibold uppercase text-white transition-colors group-hover:text-signal">
                    {next.title}
                  </p>
                </Link>
              ) : (
                <p className="font-mono text-[10px] uppercase tracking-tech text-steel-400">
                  Latest article in archive
                </p>
              )}
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-10">
              <p className="font-mono text-[10px] uppercase tracking-tech text-signal">
                Related insights
              </p>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/blog/${item.slug}`}
                    className="group block rounded-2xl border border-white/10 bg-[#0B0F18] p-6 transition-colors hover:border-signal/50"
                  >
                    <p className="font-mono text-[9px] uppercase tracking-tech text-steel-300">
                      {item.category}
                    </p>
                    <h2 className="mt-3 font-display text-xl font-semibold uppercase leading-tight text-white transition-colors group-hover:text-signal">
                      {item.title}
                    </h2>
                    <span className="mt-5 inline-block font-mono text-[10px] uppercase tracking-tech text-signal">
                      Read article &rarr;
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
