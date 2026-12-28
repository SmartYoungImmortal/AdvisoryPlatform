import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { OnboardingStage3Screen } from "@/components/onboarding/stage-screens";
import { invalidate } from "@/lib/api/use-resource";
import { clearDraft } from "@/lib/session/onboarding";
import en from "@/messages/en.json";

const api = vi.hoisted(() => ({
  listOwnSkillProofs: vi.fn(),
  submitSkillProof: vi.fn(),
  submitIdentityDocument: vi.fn(),
  getOwnAdvisorProfile: vi.fn(),
  updateAdvisorProfile: vi.fn(),
  createAdvisorProfile: vi.fn(),
}));
const push = vi.fn();
// jsdom has no media queries, which the screen frame asks for as it loads.
vi.hoisted(() => {
  window.matchMedia = () =>
    ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList;
});

vi.mock("@/lib/api/client", async (original) => ({ ...(await original<object>()), isApiConfigured: true }));
vi.mock("@/lib/api/onboarding", () => api);
vi.mock("@/lib/api/resources", () => ({
  listSkills: async () => ({ items: [{ id: "s-tax", name: "Tax" }, { id: "s-law", name: "Law" }] }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), usePathname: () => "/advisor-onboarding/stage-3" }));
vi.mock("@/components/onboarding/frame", () => ({
  ApplicationStepper: () => null,
  StageHeading: () => null,
  OnboardingSplit: ({ actions, children }: { actions: React.ReactNode; children: React.ReactNode }) => (
    <>
      {children}
      {actions}
    </>
  ),
}));

const proof = (skillId: string, skillName: string, reviewStatus: string, rejectionReason: string | null = null) => ({
  id: `p-${skillId}`,
  skillId,
  skillName,
  originalFileName: `${skillName}.pdf`,
  reviewStatus,
  rejectionReason,
  reviewedAt: null,
  createdAt: "2026-12-01T00:00:00.000Z",
});

const show = () =>
  render(
    <NextIntlClientProvider locale="en" messages={en} timeZone="Asia/Bangkok">
      <OnboardingStage3Screen />
    </NextIntlClientProvider>,
  );

beforeEach(() => {
  api.getOwnAdvisorProfile.mockResolvedValue({ verificationStatus: "SUBMITTED" });
  api.updateAdvisorProfile.mockResolvedValue({ verificationStatus: "SUBMITTED" });
  api.submitSkillProof.mockResolvedValue(undefined);
});
afterEach(() => {
  cleanup();
  invalidate();
  clearDraft();
  vi.clearAllMocks();
});

test("a returning applicant sees what was sent and sends only the rejected skill", async () => {
  api.listOwnSkillProofs.mockResolvedValue({
    items: [proof("s-tax", "Tax", "APPROVED"), proof("s-law", "Law", "REJECTED", "Unreadable scan")],
  });
  const view = show();

  await screen.findByText("Tax.pdf");
  expect(screen.getByText("Your last proof was rejected: Unreadable scan")).toBeTruthy();

  const file = new File(["x"], "law-again.pdf", { type: "application/pdf" });
  fireEvent.change(view.container.querySelector('input[type="file"]')!, { target: { files: [file] } });
  fireEvent.click(screen.getByRole("button", { name: en.advisorOnboarding.submitReview }));

  await waitFor(() => expect(push).toHaveBeenCalledWith("/advisor-onboarding/thank-you"));
  expect(api.submitSkillProof.mock.calls).toEqual([["s-law", file]]);
});

test("with every proof already sent, submitting sends none again", async () => {
  api.listOwnSkillProofs.mockResolvedValue({ items: [proof("s-tax", "Tax", "PENDING")] });
  show();

  await screen.findByText("Tax.pdf");
  fireEvent.click(screen.getByRole("button", { name: en.advisorOnboarding.submitReview }));

  await waitFor(() => expect(push).toHaveBeenCalledWith("/advisor-onboarding/thank-you"));
  expect(api.submitSkillProof).not.toHaveBeenCalled();
});
