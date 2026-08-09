"use client";

import { useState } from "react";
import type { DailyProblem } from "@/lib/types";
import DifficultyBadge from "./DifficultyBadge";
import SolutionPanel from "./SolutionPanel";
import { SkeletonCard } from "./SkeletonLoader";
import ErrorState from "./ErrorState";
import { formatISTDate } from "@/lib/ist";

interface Props {
  problem: DailyProblem | null;
  loading: boolean;
  error: boolean;
}

export default function TodayChallengeCard({ problem, loading, error }: Props) {
  const [showSolution, setShowSolution] = useState(false);

  return (
    <section id="today-challenge" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h2 className="text-2xl font-bold sm:text-3xl">🔥 Today&apos;s Coding Challenge</h2>
      <p className="mt-1 text-sm text-muted">Fresh from LeetCode&apos;s Problem of the Day.</p>

      <div className="mt-6">
        {loading && <SkeletonCard />}

        {!loading && error && (
          <ErrorState message="Unable to fetch today's LeetCode data." />
        )}

        {!loading && !error && !problem && (
          <ErrorState message="Unable to fetch today's LeetCode data." />
        )}

        {!loading && !error && problem && (
          <div className="card animate-fade-in overflow-hidden">
            <div className="gradient-bg px-6 py-2 text-xs font-semibold uppercase tracking-widest text-white/90">
              LeetCode &middot; Problem of the Day
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-muted">
                  {formatISTDate(problem.date)}
                </span>
              </div>
              <h3 className="mt-3 text-2xl font-bold sm:text-3xl">{problem.title}</h3>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <DifficultyBadge difficulty={problem.difficulty} />
                <span className="text-sm text-muted">
                  Topic: <span className="text-foreground">{problem.topics.join(" • ")}</span>
                </span>
              </div>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{problem.summary}</p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a
                  href={problem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gradient-bg rounded-xl px-6 py-3 text-center text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  Solve on LeetCode
                </a>
                <button
                  type="button"
                  onClick={() => setShowSolution(true)}
                  className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2"
                >
                  View Solution
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showSolution && problem && (
        <SolutionPanel problem={problem} onClose={() => setShowSolution(false)} />
      )}
    </section>
  );
}
