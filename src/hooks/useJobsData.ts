import { useEffect, useState } from 'react';
import type { Job } from '../data/jobs';

interface JobsCache {
  jobs: Job[];
  loaded: boolean;
}

let jobsCache: JobsCache | null = null;
let inflightJobsPromise: Promise<JobsCache> | null = null;

export function invalidateJobsCache() {
  jobsCache = null;
  inflightJobsPromise = null;
}

async function fetchJobsOnce(): Promise<JobsCache> {
  if (jobsCache) return jobsCache;
  if (inflightJobsPromise) return inflightJobsPromise;

  inflightJobsPromise = (async () => {
    try {
      const res = await fetch('/api/jobs?active=true', { cache: 'no-store' });
      if (!res.ok) {
        return { jobs: [], loaded: true };
      }
      const data = await res.json();
      const result: JobsCache = {
        jobs: Array.isArray(data?.jobs) ? data.jobs : [],
        loaded: true
      };
      jobsCache = result;
      return result;
    } catch {
      return { jobs: [], loaded: true };
    } finally {
      inflightJobsPromise = null;
    }
  })();

  return inflightJobsPromise;
}

export function useJobsData() {
  const [cache, setCache] = useState<JobsCache>(
    () => jobsCache ?? { jobs: [], loaded: false }
  );

  useEffect(() => {
    if (jobsCache) {
      if (!cache.loaded) {
        setCache(jobsCache);
      }
      return;
    }

    let active = true;
    fetchJobsOnce().then((data) => {
      if (active) setCache(data);
    });
    return () => {
      active = false;
    };
  }, [cache.loaded]);

  return cache;
}
