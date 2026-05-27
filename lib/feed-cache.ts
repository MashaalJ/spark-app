import { Spark } from '@/types';

const CACHE_DATE_KEY = 'spark_feed_date';
const CACHE_INTERESTS_KEY = 'spark_feed_interests';
const CACHE_SPARKS_KEY = 'spark_feed_sparks';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDailyFeedCache(interestLabels: string[]): Spark[] | null {
  if (typeof window === 'undefined') return null;

  const date = localStorage.getItem(CACHE_DATE_KEY);
  const interests = localStorage.getItem(CACHE_INTERESTS_KEY);
  const sparks = localStorage.getItem(CACHE_SPARKS_KEY);

  if (date !== todayKey() || interests !== interestLabels.join('|') || !sparks) {
    return null;
  }

  try {
    return JSON.parse(sparks) as Spark[];
  } catch {
    return null;
  }
}

export function setDailyFeedCache(interestLabels: string[], sparks: Spark[]): void {
  if (typeof window === 'undefined') return;

  localStorage.setItem(CACHE_DATE_KEY, todayKey());
  localStorage.setItem(CACHE_INTERESTS_KEY, interestLabels.join('|'));
  localStorage.setItem(CACHE_SPARKS_KEY, JSON.stringify(sparks));
}

export function clearDailyFeedCache(): void {
  if (typeof window === 'undefined') return;

  localStorage.removeItem(CACHE_DATE_KEY);
  localStorage.removeItem(CACHE_INTERESTS_KEY);
  localStorage.removeItem(CACHE_SPARKS_KEY);
}
