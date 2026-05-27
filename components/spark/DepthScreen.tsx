'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ExternalLink } from 'lucide-react';
import { Spark } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

interface DepthScreenProps {
  spark: Spark;
  onBack: () => void;
}

const expandedCache = new Map<string, string>();

function cacheKey(spark: Spark) {
  return `${spark.hook}::${spark.topic}`;
}

function DepthSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-6 w-full bg-spark-light-gray" />
      <Skeleton className="h-6 w-full bg-spark-light-gray" />
      <Skeleton className="h-6 w-4/5 bg-spark-light-gray" />
      <Skeleton className="h-6 w-full bg-spark-light-gray mt-6" />
      <Skeleton className="h-6 w-full bg-spark-light-gray" />
      <Skeleton className="h-6 w-3/4 bg-spark-light-gray" />
      <Skeleton className="h-6 w-full bg-spark-light-gray mt-6" />
      <Skeleton className="h-6 w-full bg-spark-light-gray" />
      <Skeleton className="h-6 w-5/6 bg-spark-light-gray" />
    </div>
  );
}

async function fetchExpansion(spark: Spark): Promise<string> {
  const res = await fetch('/api/expand', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hook: spark.hook,
      topic: spark.topic,
      depth_prompt: spark.depth_prompt,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to expand spark');
  }
  return data.body as string;
}

export function DepthScreen({ spark, onBack }: DepthScreenProps) {
  const [body, setBody] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const key = cacheKey(spark);

    const cached = expandedCache.get(key);
    if (cached) {
      setBody(cached);
      setLoading(false);
      return;
    }

    async function loadExpansion() {
      setLoading(true);
      setError(null);
      try {
        const text = await fetchExpansion(spark);
        expandedCache.set(key, text);
        if (mountedRef.current) {
          setBody(text);
        }
      } catch (err) {
        if (mountedRef.current) {
          setError(err instanceof Error ? err.message : 'Failed to expand spark');
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    }

    loadExpansion();

    return () => {
      mountedRef.current = false;
    };
  }, [spark]);

  const paragraphs = body
    ? body
        .split(/\n\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="w-full min-h-screen bg-spark-bg text-spark-text pt-20 pb-12 px-6">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 mb-8 text-spark-accent hover:opacity-70 transition-opacity"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <div className="animate-slide-up">
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="font-code text-xs tracking-wider uppercase text-spark-accent">
              {spark.topic}
            </span>
            {spark.happened && (
              <span className="font-code text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-full bg-spark-accent/15 text-spark-accent">
                {spark.happened}
              </span>
            )}
          </div>

          <h1 className="font-serif text-4xl md:text-5xl leading-tight mb-8 text-spark-text">
            {spark.hook}
          </h1>

          {loading && <DepthSkeleton />}

          {error && <p className="text-spark-text/70">{error}</p>}

          {!loading && !error && paragraphs.length > 0 && (
            <div className="space-y-6 text-spark-text/90 leading-relaxed">
              {paragraphs.map((paragraph, i) => (
                <p key={i} className="text-lg">
                  {paragraph}
                </p>
              ))}
            </div>
          )}

          {spark.source_url && !loading && (
            <div className="mt-12 pt-8 border-t border-spark-light-gray">
              <a
                href={spark.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-6 py-3 rounded-lg bg-spark-light-gray hover:bg-spark-light-gray/80 text-spark-accent transition-colors group"
              >
                <span>Read source</span>
                <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
