"use client";

import { useContent } from "@/lib/useContent";
import RefreshButton from "@/components/RefreshButton";
import TodayChallengeCard from "@/components/TodayChallengeCard";

export default function DailyChallengePage() {
  const { content, loading, refreshing, error, refresh } = useContent();

  return (
    <>
      <RefreshButton lastUpdated={content?.lastUpdated ?? null} refreshing={refreshing} onRefresh={refresh} />
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <h1 className="text-3xl font-bold sm:text-4xl">Daily Challenge</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          A new problem, sourced from LeetCode&apos;s Problem of the Day, every single day.
        </p>
      </div>
      <TodayChallengeCard problem={content?.leetcode.dailyProblem ?? null} loading={loading} error={error} />
    </>
  );
}
