import { NextResponse } from "next/server";
import { getCachedContent } from "@/lib/getCachedContent";
import type { Content, ContestEditorial } from "@/lib/types";

// Only matters on a cold cache (e.g. the very first request after deploy,
// before the cron has ever run) — that's when this falls through to a live
// buildContent() call including AI generation + validation. Warm requests
// return in ms.
export const maxDuration = 180;

const LOCKED_MESSAGE = "Solutions will be available after the contest ends.";

function gateSolutions(solutions: ContestEditorial[]): ContestEditorial[] {
  const now = Date.now();
  return solutions.map((entry) => {
    const hasEnded = now > new Date(entry.contest.endTime).getTime();
    if (hasEnded) {
      return { ...entry, locked: false };
    }
    return { ...entry, locked: true, message: LOCKED_MESSAGE, problems: [] };
  });
}

export async function GET() {
  try {
    const data: Content = await getCachedContent();

    // Gating is computed fresh on every request (never cached) since it
    // depends on "now" vs. each contest's real end time.
    const gated: Content = {
      ...data,
      solutions: gateSolutions(data.solutions),
    };

    return NextResponse.json(gated, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Failed to load content", err);
    return NextResponse.json(
      { error: "Unable to load content" },
      { status: 500 }
    );
  }
}
