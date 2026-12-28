"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

const listeners = new Set<() => void>();

/**
 * Calls `onChange` whenever the query string may have changed: Back and Forward,
 * and the router's own navigations, which fire no event of their own.
 */
export function subscribeToLocation(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function RouterWatch() {
  const params = useSearchParams();
  useEffect(() => {
    for (const listener of listeners) listener();
  }, [params]);
  return null;
}

/**
 * Passes the router's navigations on to `subscribeToLocation`. Mounted once, in
 * the root layout, with its own boundary so that `useSearchParams` leaves the
 * pages themselves prerendered.
 */
export function LocationChanges() {
  return (
    <Suspense fallback={null}>
      <RouterWatch />
    </Suspense>
  );
}
