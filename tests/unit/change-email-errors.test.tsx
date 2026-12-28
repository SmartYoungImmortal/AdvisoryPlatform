import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { formats } from "@/lib/i18n/requests";
import { ApiError } from "@/lib/api/client";

const api = vi.hoisted(() => ({ requestEmailChange: vi.fn() }));
vi.mock("@/lib/api/account", () => api);
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/session/account-bits", () => ({ useAccount: () => ({ email: "now@example.test" }) }));
// The settings page behind the dialog, and the dialog's own frame, are not under test.
vi.mock("@/components/profile/account-settings-screen", () => ({
  AccountSettingsScreen: ({ overlay }: { readonly overlay: ReactNode }) => <main>{overlay}</main>,
}));
vi.mock("@/components/profile/settings-dialog", () => ({
  PhoneShort: () => null,
  SETTINGS_DIALOG_STACK: "",
  SettingsDialog: ({ children }: { readonly children: ReactNode }) => <div>{children}</div>,
  settingsStackPill: () => "",
}));

const { ChangeEmailScreen } = await import("@/components/profile/email-screens");

async function submitRejectedWith(status: number) {
  api.requestEmailChange.mockRejectedValue(new ApiError(status, "no"));
  render(
    <NextIntlClientProvider formats={formats} locale="en" messages={messages} timeZone="Asia/Bangkok">
      <ChangeEmailScreen />
    </NextIntlClientProvider>,
  );
  const field = screen.getByLabelText(messages.changeEmail.newLabel);
  fireEvent.change(field, { target: { value: "next@example.test" } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: messages.changeEmail.submit }));
  });
  return field;
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("change email, when the request is refused", () => {
  it("says the address is taken on a 409", async () => {
    const field = await submitRejectedWith(409);
    expect(screen.getByText(messages.changeEmail.inUseFieldError)).toBeTruthy();
    expect(field.getAttribute("aria-invalid")).toBe("true");
  });

  it("asks to try again on a 400, without blaming the address", async () => {
    const field = await submitRejectedWith(400);
    expect(screen.getByRole("alert").textContent).toBe(messages.changeEmail.requestFailed);
    expect(screen.queryByText(messages.changeEmail.inUseFieldError)).toBeNull();
    expect(field.getAttribute("aria-invalid")).not.toBe("true");
  });
});
