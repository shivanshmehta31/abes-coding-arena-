"use client";

import { useContent } from "@/lib/useContent";
import RefreshButton from "@/components/RefreshButton";
import ContestEditorialBlock from "@/components/ContestEditorialBlock";
import { SkeletonCard } from "@/components/SkeletonLoader";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";

export default function SolutionsPage() {
  const { content, loading, refreshing, error, refresh } = useContent();

  const solutions = [...(content?.solutions ?? [])].sort(
    (a, b) => new Date(b.contest.endTime).getTime() - new Date(a.contest.endTime).getTime()
  );

  return (
    <>
      <RefreshButton lastUpdated={content?.lastUpdated ?? null} refreshing={refreshing} onRefresh={refresh} />
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <h1 className="text-3xl font-bold sm:text-4xl">Contest Solutions</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Editorial-style explanations for recent contests. Solutions unlock automatically once a contest ends —
          never before.
        </p>
      </div>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {loading && <SkeletonCard />}
        {!loading && error && <ErrorState message="Unable to fetch contest solution data." />}
        {!loading && !error && solutions.length === 0 && (
          <EmptyState icon="📚" message="No contest solutions available yet." />
        )}
        {!loading &&
          !error &&
          solutions.map((editorial) => (
            <div key={editorial.contest.id} className="animate-fade-in">
              <ContestEditorialBlock editorial={editorial} />
            </div>
          ))}
      </div>
    </>
  );
}
