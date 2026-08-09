"use client";

import { useState } from "react";
import type { ContestEditorial, EditorialProblem } from "@/lib/types";
import { formatISTDate, getContestPhase } from "@/lib/ist";
import DifficultyBadge from "./DifficultyBadge";
import EditorialProblemPanel from "./EditorialProblemPanel";
import PendingContent from "./PendingContent";

const PLATFORM_STYLE: Record<string, string> = {
  LeetCode: "bg-amber-500/15 text-amber-500",
  CodeChef: "bg-orange-500/15 text-orange-500",
};

export default function ContestEditorialBlock({ editorial }: { editorial: ContestEditorial }) {
  const [active, setActive] = useState<EditorialProblem | null>(null);
  const phase = getContestPhase(editorial.contest.startTime, editorial.contest.endTime);

  return (
    <div className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span
            className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${PLATFORM_STYLE[editorial.contest.platform]}`}
          >
            {editorial.contest.platform}
          </span>
          <h3 className="mt-2 text-xl font-bold">{editorial.contest.name}</h3>
          <p className="mt-1 text-sm text-muted">{formatISTDate(editorial.contest.startTime)}</p>
          <a
            href={editorial.contest.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-sm font-medium text-accent hover:underline"
          >
            View on {editorial.contest.platform} ↗
          </a>
        </div>

        {phase === "completed" ? (
          <span className="rounded-full bg-easy/10 px-3 py-1.5 text-sm font-semibold text-easy">
            ✅ Contest Completed
          </span>
        ) : phase === "live" ? (
          <span className="rounded-full bg-hard/10 px-3 py-1.5 text-sm font-semibold text-hard">
            🔴 Contest Live
          </span>
        ) : (
          <span className="rounded-full bg-surface-2 px-3 py-1.5 text-sm font-semibold text-muted">
            Upcoming
          </span>
        )}
      </div>

      {editorial.locked ? (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-dashed border-border bg-surface-2 p-5">
          <span className="text-2xl">🔒</span>
          <p className="text-sm font-medium text-muted">
            {editorial.message ?? "Solutions will be available after the contest ends."}
          </p>
        </div>
      ) : editorial.problems.length === 0 ? (
        <div className="mt-6">
          <PendingContent message="Problem data for this contest isn't available yet. Check back soon, or view it directly on the original platform." />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {editorial.problems.map((problem, idx) => (
            <div
              key={problem.title}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
            >
              <div>
                <p className="text-sm text-muted">Problem {idx + 1}</p>
                <p className="font-semibold">{problem.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <DifficultyBadge difficulty={problem.difficulty} />
                  <span className="text-xs text-muted">{problem.topics.join(" • ")}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActive(problem)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-surface-2"
              >
                View Solution
              </button>
            </div>
          ))}
        </div>
      )}

      {active && <EditorialProblemPanel problem={active} onClose={() => setActive(null)} />}
    </div>
  );
}
