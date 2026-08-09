"use client";

import { formatIST } from "@/lib/ist";

interface Props {
  lastUpdated: string | null;
  refreshing: boolean;
  onRefresh: () => void;
}

export default function RefreshButton({ lastUpdated, refreshing, onRefresh }: Props) {
  return (
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-6 text-sm text-muted sm:px-6">
      <p>{lastUpdated ? `Last Updated: ${formatIST(lastUpdated)} IST` : "Loading latest update time..."}</p>
      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-surface-2 disabled:opacity-60"
      >
        <span className={refreshing ? "animate-spin" : ""}>🔄</span>
        {refreshing ? "Refreshing..." : "Refresh Data"}
      </button>
    </div>
  );
}
