import { useEffect, useState } from 'react';
import { blogPosts as initialBlogPosts, type BlogPost } from '../data/blog';

interface BlogsCache {
  posts: BlogPost[];
  loaded: boolean;
}

let blogsCache: BlogsCache | null = null;
let inflightBlogsPromise: Promise<BlogsCache> | null = null;

export function invalidateBlogsCache() {
  blogsCache = null;
  inflightBlogsPromise = null;
}

async function fetchBlogsOnce(): Promise<BlogsCache> {
  if (blogsCache) return blogsCache;
  if (inflightBlogsPromise) return inflightBlogsPromise;

  inflightBlogsPromise = (async () => {
    try {
      const res = await fetch('/api/blogs?published=true', { cache: 'no-store' });
      if (!res.ok) {
        return { posts: initialBlogPosts, loaded: true };
      }
      const data = await res.json();
      const result: BlogsCache = {
        posts: Array.isArray(data?.blogs) ? data.blogs : initialBlogPosts,
        loaded: true
      };
      blogsCache = result;
      return result;
    } catch {
      return { posts: initialBlogPosts, loaded: true };
    } finally {
      inflightBlogsPromise = null;
    }
  })();

  return inflightBlogsPromise;
}

export function useBlogsData() {
  const [cache, setCache] = useState<BlogsCache>(
    () => blogsCache ?? { posts: initialBlogPosts, loaded: false }
  );

  useEffect(() => {
    if (blogsCache) {
      if (!cache.loaded) {
        setCache(blogsCache);
      }
      return;
    }

    let active = true;
    fetchBlogsOnce().then((data) => {
      if (active) setCache(data);
    });
    return () => {
      active = false;
    };
  }, [cache.loaded]);

  return cache;
}
