"use client";

import { getContestPhase, getCountdown, pad, type ContestPhase } from "@/lib/ist";
import { useNow } from "@/lib/useNow";

interface Props {
  startTime: string;
  endTime: string;
}

export default function CountdownTimer({ startTime, endTime }: Props) {
  const now = useNow();

  if (!now) {
    return <div className="h-14 animate-pulse rounded-lg bg-surface-2" />;
  }

  const phase: ContestPhase = getContestPhase(startTime, endTime, now);

  if (phase === "live") {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-hard/10 px-4 py-3 text-sm font-semibold text-hard">
        <span className="animate-pulse-dot h-2 w-2 rounded-full bg-hard" />
        🔴 Contest is Live
      </div>
    );
  }

  if (phase === "completed") {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-easy/10 px-4 py-3 text-sm font-semibold text-easy">
        ✅ Contest Completed
      </div>
    );
  }

  const { days, hours, minutes, seconds } = getCountdown(startTime, now);

  return (
    <div className="rounded-lg bg-surface-2 px-4 py-3">
      <p className="text-xs font-medium text-muted">Starts in</p>
      <div className="mt-1 flex items-center gap-1 font-mono text-lg font-bold tabular-nums text-accent">
        <span>{pad(days)}</span>
        <span className="text-muted">:</span>
        <span>{pad(hours)}</span>
        <span className="text-muted">:</span>
        <span>{pad(minutes)}</span>
        <span className="text-muted">:</span>
        <span>{pad(seconds)}</span>
      </div>
      <div className="mt-0.5 flex gap-1 text-[10px] uppercase tracking-wide text-muted">
        <span className="w-[22px] text-center">Day</span>
        <span className="w-1" />
        <span className="w-[22px] text-center">Hrs</span>
        <span className="w-1" />
        <span className="w-[22px] text-center">Min</span>
        <span className="w-1" />
        <span className="w-[22px] text-center">Sec</span>
      </div>
    </div>
  );
}
