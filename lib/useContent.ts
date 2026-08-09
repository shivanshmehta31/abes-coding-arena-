"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Content } from "@/lib/types";

const POLL_INTERVAL_MS = 20 * 60 * 1000; // 20 minutes

interface UseContentResult {
  content: Content | null;
  loading: boolean;
  refreshing: boolean;
  error: boolean;
  refresh: () => Promise<void>;
}

export function useContent(): UseContentResult {
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const lastUpdatedRef = useRef<string | null>(null);

  const fetchContent = useCallback(async (isManual: boolean) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      if (!res.ok) throw new Error("Request failed");
      const data: Content = await res.json();
      if (!isManual && lastUpdatedRef.current === data.lastUpdated) {
        return;
      }
      lastUpdatedRef.current = data.lastUpdated;
      setContent(data);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Initial + polling fetch of /api/content; setState happens after the
    // internal await, not synchronously, so this is safe despite the lint rule.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchContent(false);
    const interval = setInterval(() => fetchContent(false), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchContent]);

  const refresh = useCallback(() => fetchContent(true), [fetchContent]);

  return { content, loading, refreshing, error, refresh };
}
