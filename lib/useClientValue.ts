"use client";

import { useSyncExternalStore } from "react";

function subscribeNoop() {
  return () => {};
}

/** Reads a value that's only meaningful on the client (e.g. depends on the viewer's clock). Returns null during SSR / before hydration. */
export function useClientValue<T>(getValue: () => T): T | null {
  return useSyncExternalStore(subscribeNoop, getValue, () => null);
}
