"use client";

import { useEffect } from "react";
import type { EditorialProblem } from "@/lib/types";
import DifficultyBadge from "./DifficultyBadge";
import CodeBlock from "./CodeBlock";
import PendingContent from "./PendingContent";

interface Props {
  problem: EditorialProblem;
  onClose: () => void;
}

export default function EditorialProblemPanel({ problem, onClose }: Props) {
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
      <div className="card w-full max-w-3xl p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Contest Editorial</p>
            <h2 className="mt-1 text-2xl font-bold">{problem.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <DifficultyBadge difficulty={problem.difficulty} />
              <span className="text-sm text-muted">{problem.topics.join(" • ")}</span>
            </div>
            <a
              href={problem.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm font-medium text-accent hover:underline"
            >
              Open original problem ↗
            </a>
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
          {problem.content === null ? (
            <PendingContent message="This editorial is still being generated. Please check back shortly, or read the original problem using the link above." />
          ) : (
            <>
              <section>
                <h3 className="text-sm font-semibold text-foreground">Explanation</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{problem.content.explanation}</p>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">🧠 Approach</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{problem.content.approach}</p>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">⏱ Complexity</h3>
                <div className="mt-2 flex flex-wrap gap-3 text-sm">
                  <span className="rounded-lg bg-surface-2 px-3 py-1.5">
                    Time: <code className="font-mono text-accent">{problem.content.timeComplexity}</code>
                  </span>
                  <span className="rounded-lg bg-surface-2 px-3 py-1.5">
                    Space: <code className="font-mono text-accent">{problem.content.spaceComplexity}</code>
                  </span>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">💻 Solution</h3>
                <div className="mt-2">
                  <CodeBlock code={problem.content.code} />
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
