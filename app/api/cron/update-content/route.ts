import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { CONTENT_CACHE_TAG, getCachedContent } from "@/lib/getCachedContent";

// Re-warming the cache can fire up to ~5 problems through a generate-then-judge
// pipeline (two sequential AI calls each) in parallel across problems. Still
// well under Vercel's 300s default ceiling on Hobby/Pro with Fluid Compute.
export const maxDuration = 180;

/**
 * Triggered by Vercel Cron once a day (see vercel.json). Expires the cached
 * content immediately, then re-warms it in the same invocation so the cache
 * is already fresh by the time students open the site — rather than leaving
 * the first visitor of the day to pay for the live fetch.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  revalidateTag(CONTENT_CACHE_TAG, { expire: 0 });
  const content = await getCachedContent();

  return NextResponse.json({
    revalidated: true,
    now: new Date().toISOString(),
    dailyProblem: content.leetcode.dailyProblem?.title ?? null,
    leetcodeContests: content.leetcode.contests.length,
    codechefContests: content.codechef.contests.length,
    editorials: content.solutions.length,
  });
}
