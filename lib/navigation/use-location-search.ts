"use client";

import { useSyncExternalStore } from "react";

import { subscribeToLocation } from "@/lib/navigation/location-changes";

function getSearch(): string {
  return window.location.search;
}

function getServerSearch(): string {
  return "";
}

/** Read the current query string without suspending a static-exported route. */
export function useLocationSearch(): string {
  return useSyncExternalStore(subscribeToLocation, getSearch, getServerSearch);
}
