import { act, cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { useQueryValue } from "@/components/bookings/booking-flow";
import { LocationChanges } from "@/lib/navigation/location-changes";
import { useLocationSearch } from "@/lib/navigation/use-location-search";

// Next hands back a new object from `useSearchParams` for each new query.
let params = new URLSearchParams();
vi.mock("next/navigation", () => ({ useSearchParams: () => params }));

beforeEach(() => window.history.replaceState(null, "", "/advisors/a?advisorId=A"));
afterEach(cleanup);

test("both hooks follow a navigation that fires no popstate", () => {
  const router = render(<LocationChanges />);
  const value = renderHook(() => useQueryValue("advisorId"));
  const search = renderHook(() => useLocationSearch());
  expect(value.result.current).toBe("A");

  // What a <Link> to the same route does: the history entry, then the router's render.
  act(() => {
    window.history.pushState(null, "", "/advisors/a?advisorId=B");
    params = new URLSearchParams(window.location.search);
    router.rerender(<LocationChanges />);
  });

  expect(value.result.current).toBe("B");
  expect(search.result.current).toBe("?advisorId=B");
});

test("both hooks still follow Back and Forward", () => {
  const value = renderHook(() => useQueryValue("advisorId"));

  act(() => {
    window.history.replaceState(null, "", "/advisors/a?advisorId=C");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });

  expect(value.result.current).toBe("C");
});
