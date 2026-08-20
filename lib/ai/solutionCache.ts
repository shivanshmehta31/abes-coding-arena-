import { unstable_cache } from "next/cache";

// 30-day safety net, not a real expiry — a validated AI solution never goes
// stale (the underlying problem never changes once a contest is over).
const REVALIDATE_SECONDS = 60 * 60 * 24 * 30;

/**
 * Wraps a per-problem AI generation call so a successful result survives the
 * daily content-cache revalidation instead of being regenerated from scratch
 * on every cron run. Deliberately NOT tagged with CONTENT_CACHE_TAG, so
 * revalidateTag(CONTENT_CACHE_TAG) never evicts it — each cron/manual
 * retrigger then spends its whole Groq rate-limit budget on problems that
 * are still missing, instead of re-paying for ones that already succeeded.
 *
 * A failed generation (null) is never cached: unstable_cache doesn't persist
 * a thrown rejection, so returning null as "throw, then swallow" makes a
 * "pending" result retry naturally on the next call rather than locking in.
 */
export function cachedSolution<T>(
  keyParts: string[],
  generate: () => Promise<T | null>
): () => Promise<T | null> {
  const cached = unstable_cache(
    async () => {
      const result = await generate();
      if (result === null) {
        throw new Error("AI generation did not produce a usable result");
      }
      return result;
    },
    keyParts,
    { revalidate: REVALIDATE_SECONDS }
  );

  return async () => {
    try {
      return await cached();
    } catch {
      return null;
    }
  };
}
