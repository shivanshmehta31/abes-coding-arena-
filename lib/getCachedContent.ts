import { unstable_cache } from "next/cache";
import { buildContent } from "./buildContent";

export const CONTENT_CACHE_TAG = "content";

/**
 * Cached wrapper around buildContent(). On Vercel this persists across
 * serverless invocations (Vercel Data Cache), so the live LeetCode/CodeChef
 * fetches only run when the cache is empty, revalidated on a schedule, or
 * explicitly invalidated by the cron route below.
 *
 * The 24h `revalidate` is a safety net only — the cron job is what actually
 * keeps this fresh daily; if a cron run is ever missed, this guarantees the
 * data self-heals within a day regardless.
 */
export const getCachedContent = unstable_cache(buildContent, ["site-content"], {
  tags: [CONTENT_CACHE_TAG],
  revalidate: 86400,
});
