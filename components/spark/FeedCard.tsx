'use client';

import { ExternalLink } from 'lucide-react';
import { Spark } from '@/types';

interface FeedCardProps {
  spark: Spark;
  onDepth: () => void;
  onNext: () => void;
}

export function FeedCard({ spark, onDepth, onNext }: FeedCardProps) {
  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center px-4 pt-24 pb-8">
      <div className="animate-fade-in w-full max-w-2xl flex flex-col">
        <div
          role="button"
          tabIndex={0}
          onClick={onDepth}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onDepth();
            }
          }}
          className="relative rounded-2xl bg-spark-dark-gray/50 backdrop-blur-sm border border-spark-light-gray p-8 md:p-12 shadow-spark-glow-lg flex-1 flex flex-col justify-between cursor-pointer hover:border-spark-accent/40 transition-colors"
        >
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

          <h1 className="font-serif text-2xl sm:text-3xl md:text-5xl leading-tight mb-6 md:mb-8 text-spark-text text-balance">
            {spark.hook}
          </h1>

          {spark.source_url && (
            <a
              href={spark.source_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 text-sm text-spark-text/50 hover:text-spark-accent transition-colors mb-6"
            >
              <span className="font-code text-xs">Source</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <div
            className="flex flex-col sm:flex-row gap-3 mt-auto pt-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onDepth}
              className="w-full sm:flex-1 px-6 py-3 sm:py-4 rounded-lg bg-spark-accent text-spark-bg font-medium hover:shadow-spark-glow-lg transition-all duration-200 hover:scale-105 active:scale-95 text-sm sm:text-base"
            >
              Go Deeper
            </button>
            <button
              onClick={onNext}
              className="w-full sm:flex-1 px-6 py-3 sm:py-4 rounded-lg bg-spark-light-gray text-spark-text font-medium hover:bg-spark-light-gray/80 transition-all duration-200 hover:scale-105 active:scale-95 text-sm sm:text-base"
            >
              Next Spark →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
