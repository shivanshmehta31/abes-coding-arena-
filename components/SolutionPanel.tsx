"use client";

import { useEffect } from "react";
import type { DailyProblem } from "@/lib/types";
import DifficultyBadge from "./DifficultyBadge";
import CodeBlock from "./CodeBlock";
import PendingContent from "./PendingContent";

interface SolutionPanelProps {
  problem: DailyProblem;
  onClose: () => void;
}

export default function SolutionPanel({ problem, onClose }: SolutionPanelProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-10 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">LeetCode Solution</p>
            <h2 className="mt-1 text-2xl font-bold">{problem.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <DifficultyBadge difficulty={problem.difficulty} />
              <span className="text-sm text-muted">{problem.topics.join(" • ")}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <section>
            <h3 className="text-sm font-semibold text-foreground">Problem</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{problem.summary}</p>
          </section>

          {problem.solution === null ? (
            <PendingContent message="Solution currently being verified. Please check back shortly, or solve it directly on LeetCode using the link above." />
          ) : (
            <>
              <section className="rounded-xl border border-border bg-surface-2 p-4">
                <h3 className="text-sm font-semibold text-foreground">💡 Hint</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{problem.solution.hint}</p>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">🧠 Approach</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{problem.solution.approach}</p>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">🔎 Step-by-Step Explanation</h3>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
                  {problem.solution.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">⏱ Complexity</h3>
                <div className="mt-2 flex flex-wrap gap-3 text-sm">
                  <span className="rounded-lg bg-surface-2 px-3 py-1.5">
                    Time: <code className="font-mono text-accent">{problem.solution.timeComplexity}</code>
                  </span>
                  <span className="rounded-lg bg-surface-2 px-3 py-1.5">
                    Space: <code className="font-mono text-accent">{problem.solution.spaceComplexity}</code>
                  </span>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">💻 Solution</h3>
                <div className="mt-2">
                  <CodeBlock code={problem.solution.code} />
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
