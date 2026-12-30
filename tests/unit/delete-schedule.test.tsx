import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { DeleteSchedule } from "@/components/availability/delete-schedule";
import { invalidate } from "@/lib/api/use-resource";
import en from "@/messages/en.json";

const api = vi.hoisted(() => ({ getProfileServiceUsage: vi.fn(), deleteProfile: vi.fn() }));
const push = vi.fn();
vi.mock("@/lib/api/client", async (original) => ({ ...(await original<object>()), isApiConfigured: true }));
vi.mock("@/lib/availability/api", () => ({ availabilityApi: api }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const profile = { id: "p1", name: "Evenings", weeklyWindows: [], specificWindows: [], blockedPeriods: [] };
const show = () =>
  render(
    <NextIntlClientProvider locale="en" messages={en} timeZone="Asia/Bangkok">
      <DeleteSchedule profile={profile as never} />
    </NextIntlClientProvider>,
  );

beforeEach(() => {
  api.getProfileServiceUsage.mockResolvedValue(new Map());
  api.deleteProfile.mockResolvedValue(profile);
});
afterEach(() => {
  cleanup();
  invalidate();
  vi.clearAllMocks();
});

test("deletes an unused schedule only after the advisor confirms", async () => {
  show();
  fireEvent.click(await screen.findByRole("button", { name: en.availability.delete }));
  fireEvent.click(screen.getByRole("button", { name: en.common.cancel }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(api.deleteProfile).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: en.availability.delete }));
  fireEvent.click(screen.getByRole("button", { name: en.availability.deleteConfirm }));
  await waitFor(() => expect(push).toHaveBeenCalledWith("/availability"));
  expect(api.deleteProfile).toHaveBeenCalledWith("p1");
});

test("offers no delete for a schedule a service books from", async () => {
  api.getProfileServiceUsage.mockResolvedValue(new Map([["p1", 1]]));
  const { container } = show();
  await waitFor(() => expect(api.getProfileServiceUsage).toHaveBeenCalled());
  await Promise.resolve();
  expect(container.textContent).toBe("");
});
