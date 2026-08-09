"use client";

import { useEffect, useState } from "react";

const listeners = new Set<(ms: number) => void>();
let intervalId: ReturnType<typeof setInterval> | null = null;

function ensureInterval() {
  if (intervalId === null) {
    intervalId = setInterval(() => {
      const now = Date.now();
      listeners.forEach((listener) => listener(now));
    }, 1000);
  }
}

/** Ticking clock, re-synced every second via one shared interval across all
 * callers. Returns null until the first tick (avoids an SSR/client mismatch). */
export function useNow(): Date | null {
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    ensureInterval();
    listeners.add(setMs);
    return () => {
      listeners.delete(setMs);
      if (listeners.size === 0 && intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };
  }, []);

  return ms === null ? null : new Date(ms);
}
