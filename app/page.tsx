"use client";

import { useContent } from "@/lib/useContent";
import GreetingBanner from "@/components/GreetingBanner";
import RefreshButton from "@/components/RefreshButton";
import Hero from "@/components/Hero";
import TodayChallengeCard from "@/components/TodayChallengeCard";
import UpcomingContestsSection from "@/components/UpcomingContestsSection";
import LatestEditorialSection from "@/components/LatestEditorialSection";
import CodeChefArenaSection from "@/components/CodeChefArenaSection";
import WhyCPSection from "@/components/WhyCPSection";

export default function Home() {
  const { content, loading, refreshing, error, refresh } = useContent();

  const allContests = [
    ...(content?.leetcode.contests ?? []),
    ...(content?.codechef.contests ?? []),
  ];

  return (
    <>
      <GreetingBanner />
      <RefreshButton lastUpdated={content?.lastUpdated ?? null} refreshing={refreshing} onRefresh={refresh} />

      <Hero />

      <TodayChallengeCard problem={content?.leetcode.dailyProblem ?? null} loading={loading} error={error} />

      <UpcomingContestsSection contests={allContests} loading={loading} error={error} />

      <LatestEditorialSection solutions={content?.solutions ?? []} loading={loading} error={error} />

      <CodeChefArenaSection
        contests={content?.codechef.contests ?? []}
        solutions={content?.solutions ?? []}
        loading={loading}
        error={error}
      />

      <WhyCPSection />
    </>
  );
}
