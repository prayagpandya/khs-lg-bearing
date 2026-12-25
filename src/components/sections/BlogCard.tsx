import { Link } from 'react-router-dom';
import { BlogPost } from '../../data/blog';
import { BearingGlyph } from '../ui/BearingGlyph';

export function BlogVisual({ post, large = false }: { post: BlogPost; large?: boolean }) {
  const shape = post.category === 'Linear Motion' || post.category === 'Maintenance' ? 'linear' : post.category === 'Engineering' ? 'roller' : 'ball';
  return (
    <div className={`relative overflow-hidden border-b border-white/10 bg-white/[0.02] flex items-center justify-center ${large ? 'matte-glass-card rounded-2xl w-full aspect-[16/9] max-h-[520px]' : 'rounded-t-2xl w-full aspect-[16/9]'}`}>
      {post.image ? (
        <img
          src={post.image}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      ) : (
        <>
          <div className="industrial-grid absolute inset-0 opacity-30" aria-hidden />
          <div className="absolute inset-0 flex items-center justify-center opacity-75">
            <div className="absolute h-48 w-48 rounded-full border border-signal/10" aria-hidden />
            <div className="absolute h-36 w-36 rounded-full border border-signal/10" aria-hidden />
            <div className="h-32 w-32 sm:h-40 sm:w-40"><BearingGlyph shape={shape} rollers={12} /></div>
          </div>
        </>
      )}
    </div>
  );
}

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      aria-label={post.title}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-700 bg-ink-950 transition-colors duration-300 hover:border-signal/60"
    >
      <BlogVisual post={post} />
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9px] uppercase tracking-tech text-steel-500">
          <span className="text-signal">{post.category}</span>
          <span>{new Date(post.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <span>{post.readTime}</span>
        </div>
        <h2 className="mt-5 font-display text-2xl font-semibold uppercase leading-[0.98] text-steel-50 transition-colors group-hover:text-signal">
          {post.title}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-steel-500">{post.excerpt}</p>
      </div>
    </Link>
  );
}