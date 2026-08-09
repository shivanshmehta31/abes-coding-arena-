import type { ContestEditorial } from "@/lib/types";
import ContestEditorialBlock from "./ContestEditorialBlock";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";
import { SkeletonCard } from "./SkeletonLoader";

interface Props {
  solutions: ContestEditorial[];
  loading: boolean;
  error: boolean;
}

export default function LatestEditorialSection({ solutions, loading, error }: Props) {
  const latest = [...solutions].sort(
    (a, b) => new Date(b.contest.endTime).getTime() - new Date(a.contest.endTime).getTime()
  )[0];

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h2 className="text-2xl font-bold sm:text-3xl">📚 Latest Contest Solutions</h2>
      <p className="mt-1 text-sm text-muted">
        Editorial-style explanations for the most recent contest, unlocked once it ends.
      </p>

      <div className="mt-6">
        {loading && <SkeletonCard />}
        {!loading && error && <ErrorState message="Unable to fetch contest editorial data." />}
        {!loading && !error && !latest && (
          <EmptyState icon="📚" message="No contest solutions available yet." />
        )}
        {!loading && !error && latest && (
          <div className="animate-fade-in">
            <ContestEditorialBlock editorial={latest} />
          </div>
        )}
      </div>
    </section>
  );
}
