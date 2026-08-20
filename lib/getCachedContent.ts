import { unstable_cache } from "next/cache";
import { fetchRawContent, enrichContentWithAI } from "./buildContent";
import type { Content } from "./types";

export const CONTENT_CACHE_TAG = "content";

/**
 * Cached wrapper around fetchRawContent(). On Vercel this persists across
 * serverless invocations (Vercel Data Cache), so the live LeetCode/CodeChef
 * fetches only run when the cache is empty, revalidated on a schedule, or
 * explicitly invalidated by the cron route below.
 *
 * The 24h `revalidate` is a safety net only — the cron job is what actually
 * keeps this fresh daily; if a cron run is ever missed, this guarantees the
 * data self-heals within a day regardless.
 */
const getCachedRawContent = unstable_cache(fetchRawContent, ["site-content"], {
  tags: [CONTENT_CACHE_TAG],
  revalidate: 86400,
});

/**
 * AI enrichment is applied *after* getCachedRawContent() resolves, not
 * inside it — each problem's own persistent cache (see ai/solutionCache.ts)
 * only works when it isn't nested inside another unstable_cache call, so it
 * must run outside this function's cache scope.
 */
export async function getCachedContent(): Promise<Content> {
  const raw = await getCachedRawContent();
  return enrichContentWithAI(raw);
}
