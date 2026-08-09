import type { Contest, ContestEditorial } from "@/lib/types";
import ContestCard from "./ContestCard";
import ContestEditorialBlock from "./ContestEditorialBlock";
import { SkeletonContestCard } from "./SkeletonLoader";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

interface Props {
  contests: Contest[];
  solutions: ContestEditorial[];
  loading: boolean;
  error: boolean;
}

export default function CodeChefArenaSection({ contests, solutions, loading, error }: Props) {
  const sorted = [...contests].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const latestCodeChef = solutions
    .filter((s) => s.contest.platform === "CodeChef")
    .sort((a, b) => new Date(b.contest.endTime).getTime() - new Date(a.contest.endTime).getTime())[0];

  return (
    <section className="bg-surface-2/40 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">🟠 CodeChef Arena</h2>
        <p className="mt-1 text-sm text-muted">Upcoming contests and the latest editorial from CodeChef.</p>

        <h3 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted">
          Upcoming CodeChef Contests
        </h3>
        <div className="mt-4">
          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <SkeletonContestCard key={i} />
              ))}
            </div>
          )}
          {!loading && error && <ErrorState message="CodeChef contest information is temporarily unavailable." />}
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

        <h3 className="mt-10 text-sm font-semibold uppercase tracking-wide text-muted">
          Latest CodeChef Contest
        </h3>
        <div className="mt-4">
          {!loading && !error && latestCodeChef && (
            <div className="animate-fade-in">
              <ContestEditorialBlock editorial={latestCodeChef} />
            </div>
          )}
          {!loading && !error && !latestCodeChef && (
            <EmptyState icon="📚" message="No CodeChef editorial available yet." />
          )}
        </div>
      </div>
    </section>
  );
}
