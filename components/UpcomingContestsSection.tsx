import type { Contest } from "@/lib/types";
import ContestCard from "./ContestCard";
import { SkeletonContestCard } from "./SkeletonLoader";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

interface Props {
  contests: Contest[];
  loading: boolean;
  error: boolean;
}

export default function UpcomingContestsSection({ contests, loading, error }: Props) {
  const sorted = [...contests].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  return (
    <section id="upcoming-contests" className="bg-surface-2/40 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">🏆 Upcoming Contests</h2>
        <p className="mt-1 text-sm text-muted">LeetCode &amp; CodeChef contests, all times in IST.</p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => <SkeletonContestCard key={i} />)}
        </div>

        {!loading && error && <ErrorState message="Unable to fetch contest data." />}

        {!loading && !error && sorted.length === 0 && (
          <EmptyState message="No upcoming contests found." />
        )}

        {!loading && !error && sorted.length > 0 && (
          <div className="grid animate-fade-in gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((contest) => (
              <ContestCard key={contest.id} contest={contest} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
