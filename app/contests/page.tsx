"use client";

import { useContent } from "@/lib/useContent";
import RefreshButton from "@/components/RefreshButton";
import UpcomingContestsSection from "@/components/UpcomingContestsSection";
import CodeChefArenaSection from "@/components/CodeChefArenaSection";

export default function ContestsPage() {
  const { content, loading, refreshing, error, refresh } = useContent();

  const allContests = [
    ...(content?.leetcode.contests ?? []),
    ...(content?.codechef.contests ?? []),
  ];

  return (
    <>
      <RefreshButton lastUpdated={content?.lastUpdated ?? null} refreshing={refreshing} onRefresh={refresh} />
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <h1 className="text-3xl font-bold sm:text-4xl">Contests</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Every upcoming LeetCode and CodeChef contest, with live countdowns in IST.
        </p>
      </div>
      <UpcomingContestsSection contests={allContests} loading={loading} error={error} />
      <CodeChefArenaSection
        contests={content?.codechef.contests ?? []}
        solutions={content?.solutions ?? []}
        loading={loading}
        error={error}
      />
    </>
  );
}
