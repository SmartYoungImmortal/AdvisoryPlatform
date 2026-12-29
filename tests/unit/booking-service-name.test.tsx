import { cleanup, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/th.json";
import { formats } from "@/lib/i18n/requests";
import type { ApiBooking } from "@/lib/api/types";

// FE #119: a booking names its own service, so one the catalogue no longer lists still has a name.
const reads = vi.hoisted(() => ({ bookings: [] as unknown[] }));
vi.mock("@/lib/api/use-resource", () => ({
  invalidate: vi.fn(),
  useLastAnswer: (resource: { data: unknown }) => resource.data,
  useResource: (key: string) => ({
    data: key === "bookings/me/all" ? reads.bookings : undefined,
    loading: false,
    error: null,
    reload: () => undefined,
  }),
}));
vi.mock("@/components/bookings/use-booking-meeting", () => ({
  useBookingMeeting: () => ({ open: false, opensAt: null, ended: false, joining: false, problem: null, join: vi.fn() }),
}));
vi.mock("@/lib/api/resources", () => ({ getMyBookingInvoice: vi.fn(), listMyRefundCases: vi.fn() }));
vi.mock("next/image", () => ({ default: () => null }));
// The real one draws its image only once the browser has loaded it.
vi.mock("@/components/ui/avatar", () => ({
  Avatar: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
  AvatarFallback: () => null,
  AvatarImage: ({ src }: { src: string }) => <span data-testid="service-picture" data-src={src} />,
}));

// The sheet's module graph registers a scroll plugin that asks the window for media queries.
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
  dispatchEvent: () => false,
})) as typeof window.matchMedia;

const { BookingSheet } = await import("@/components/bookings/booking-sheet");

const now = Date.parse("2026-11-04T12:00:00Z");
const booking: ApiBooking = {
  id: "550e8400-e29b-41d4-a716-446655440000", serviceId: "service", advisorId: "advisor", adviseeId: "advisee",
  startTime: "2026-11-11T03:30:00Z", endTime: "2026-11-11T04:00:00Z", unavailableUntil: "2026-11-11T04:00:00Z",
  state: "BOOKED", blocksAvailability: true, cancelledAt: null, cancelledByUserId: null, createdAt: "2026-11-01T00:00:00Z",
};
const named: ApiBooking = { ...booking, serviceName: "Hidden tax clinic", serviceImageUrl: "https://files.test/a.jpg" };

function show(subject: ApiBooking) {
  return render(
    <NextIntlClientProvider formats={formats} locale="th" messages={messages} timeZone="Asia/Bangkok">
      <BookingSheet entry={{ booking: subject, service: undefined, advisor: undefined }} now={now} onChanged={() => undefined} />
    </NextIntlClientProvider>,
  );
}

afterEach(cleanup);

describe("a booking of a service the catalogue does not list", () => {
  it("is titled and pictured in the popup from the booking itself", () => {
    show(named);
    const title = screen.getByRole("heading", { level: 1 });
    expect(within(title).getByText("Hidden tax clinic")).toBeTruthy();
    expect(screen.getByTestId("service-picture").dataset.src).toBe("https://files.test/a.jpg");
  });

  it("says the details are unavailable, with no picture, from an API that sends neither", () => {
    show(booking);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(messages.bookings.detailsUnavailableValue);
    expect(screen.queryByTestId("service-picture")).toBeNull();
  });
});
