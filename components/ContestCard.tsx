import type { Contest } from "@/lib/types";
import { formatISTDate, formatISTTime, formatDuration } from "@/lib/ist";
import CountdownTimer from "./CountdownTimer";

const PLATFORM_STYLE: Record<Contest["platform"], string> = {
  LeetCode: "bg-amber-500/15 text-amber-500",
  CodeChef: "bg-orange-500/15 text-orange-500",
};

export default function ContestCard({ contest }: { contest: Contest }) {
  return (
    <div className="card flex flex-col p-5">
      <span
        className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${PLATFORM_STYLE[contest.platform]}`}
      >
        {contest.platform}
      </span>
      <h3 className="mt-3 text-lg font-bold leading-snug">{contest.name}</h3>
      <p className="mt-1.5 text-sm text-muted">{formatISTDate(contest.startTime)}</p>
      <p className="text-sm text-muted">
        {formatISTTime(contest.startTime)} &middot; {formatDuration(contest.durationMinutes)}
      </p>

      <div className="mt-4">
        <CountdownTimer startTime={contest.startTime} endTime={contest.endTime} />
      </div>

      <a
        href={contest.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 rounded-xl border border-border px-4 py-2.5 text-center text-sm font-semibold text-foreground transition-colors hover:bg-surface-2"
      >
        View Contest
      </a>
    </div>
  );
}
