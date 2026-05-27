'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import { FeedMode, Spark } from '@/types';
import {
  getDailyFeedCache,
  setDailyFeedCache,
} from '@/lib/feed-cache';
import { Skeleton } from '@/components/ui/skeleton';
import { FeedCard } from './FeedCard';

interface FeedScreenProps {
  interestLabels: string[];
  userName?: string;
  feedMode: FeedMode;
  refreshToken?: number;
  onDepth: (spark: Spark) => void;
  onSettings: () => void;
}

const PREFETCH_AT_INDEX = 10;
const BATCH_SIZE_HINT = 15;

function FeedSkeleton() {
  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center px-4 pt-24 pb-8">
      <div className="w-full max-w-2xl">
        <div className="rounded-2xl bg-spark-dark-gray/50 backdrop-blur-sm border border-spark-light-gray p-8 md:p-12 shadow-spark-glow-lg">
          <Skeleton className="h-4 w-24 mb-6 bg-spark-light-gray" />
          <Skeleton className="h-10 w-full mb-4 bg-spark-light-gray" />
          <Skeleton className="h-10 w-4/5 mb-4 bg-spark-light-gray" />
          <Skeleton className="h-10 w-3/5 mb-12 bg-spark-light-gray" />
          <div className="flex flex-col sm:flex-row gap-3 pt-8">
            <Skeleton className="h-12 flex-1 bg-spark-light-gray" />
            <Skeleton className="h-12 flex-1 bg-spark-light-gray" />
          </div>
        </div>
      </div>
    </div>
  );
}

async function fetchSparksFromApi(
  interestLabels: string[],
  mode: FeedMode
): Promise<Spark[]> {
  const res = await fetch('/api/sparks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interests: interestLabels, mode }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load briefing');
  }
  return data.sparks as Spark[];
}

export function FeedScreen({
  interestLabels,
  userName,
  feedMode,
  refreshToken = 0,
  onDepth,
  onSettings,
}: FeedScreenProps) {
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const prefetchingRef = useRef(false);

  const fetchSparks = useCallback(
    async (skipCache: boolean) => {
      if (!skipCache) {
        const cached = getDailyFeedCache(interestLabels);
        if (cached?.length) {
          setFromCache(true);
          return cached;
        }
      }

      setFromCache(false);
      const batch = await fetchSparksFromApi(interestLabels, feedMode);
      if (!batch.length) {
        throw new Error('No sparks returned from API');
      }
      if (!skipCache) {
        setDailyFeedCache(interestLabels, batch);
      }
      return batch;
    },
    [interestLabels, feedMode]
  );

  const loadSparks = useCallback(
    async (skipCache: boolean) => {
      setLoading(true);
      setLoadFailed(false);
      try {
        const batch = await fetchSparks(skipCache);
        setSparks(batch);
        setCurrentIndex(0);
        setLoadFailed(false);
      } catch (err) {
        console.error('Feed load failed:', err);
        setSparks([]);
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    },
    [fetchSparks]
  );

  useEffect(() => {
    loadSparks(refreshToken > 0);
  }, [loadSparks, refreshToken]);

  useEffect(() => {
    if (
      currentIndex !== PREFETCH_AT_INDEX ||
      sparks.length === 0 ||
      prefetchingRef.current
    ) {
      return;
    }

    prefetchingRef.current = true;

    fetchSparks(true)
      .then((batch) => {
        if (batch.length > 0) {
          setSparks((prev) => [...prev, ...batch]);
        }
      })
      .catch(() => {
        // Silent fail for background prefetch
      })
      .finally(() => {
        prefetchingRef.current = false;
      });
  }, [currentIndex, sparks.length, fetchSparks]);

  const handleRetry = () => {
    loadSparks(true);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => {
      if (sparks.length === 0) return 0;
      return Math.min(prev + 1, sparks.length - 1);
    });
  };

  const currentSpark = sparks[currentIndex];
  const showRetry = !loading && (loadFailed || sparks.length === 0);

  return (
    <div className="relative w-full h-screen bg-spark-bg overflow-hidden">
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-4">
        <div>
          <h1 className="font-serif text-2xl text-spark-text">Spark</h1>
          {userName ? (
            <p className="text-spark-text/70 text-sm mt-0.5">
              Hello {userName}, keep your curiosity sharp today.
            </p>
          ) : null}
          {!loading && !showRetry && (
            <p className="font-code text-[10px] tracking-wider uppercase text-spark-text/50 mt-0.5">
              {fromCache
                ? "Today's facts (cached)"
                : 'Facts to learn & remember'}
            </p>
          )}
        </div>
        <button
          onClick={onSettings}
          className="p-2 rounded-full hover:bg-spark-light-gray transition-colors"
          aria-label="Settings"
        >
          <Settings className="w-6 h-6 text-spark-accent" />
        </button>
      </div>

      {loading && <FeedSkeleton />}

      {showRetry && (
        <div className="flex flex-col items-center justify-center h-full px-6 text-center">
          <button
            type="button"
            onClick={handleRetry}
            className="text-spark-text/80 text-lg font-medium hover:text-spark-accent transition-colors"
          >
            Couldn&apos;t load sparks — tap to retry
          </button>
        </div>
      )}

      {!loading && !showRetry && currentSpark && (
        <FeedCard
          spark={currentSpark}
          onNext={handleNext}
          onDepth={() => onDepth(currentSpark)}
        />
      )}

      {!loading && !showRetry && sparks.length > 0 && (
        <div className="absolute bottom-8 left-0 right-0 flex flex-col items-center gap-2 px-4">
          <p className="font-code text-[10px] text-spark-text/40">
            {currentIndex + 1} / {sparks.length}
            {sparks.length >= BATCH_SIZE_HINT ? ' · more loading ahead' : ''}
          </p>
          <div className="flex justify-center gap-1">
            {Array.from({ length: Math.min(5, sparks.length) }).map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all ${
                  i === currentIndex % 5
                    ? 'w-8 bg-spark-accent'
                    : 'w-2 bg-spark-light-gray'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
