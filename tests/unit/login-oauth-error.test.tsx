import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { oauthErrorMessage } from "@/components/auth/oauth-error";
import en from "@/messages/en.json";
import th from "@/messages/th.json";
import { formats } from "@/lib/i18n/requests";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock("@/lib/session", () => ({ roleHome: vi.fn(), safeNext: vi.fn(), signIn: vi.fn() }));
// The page's frame and the provider buttons are not under test.
vi.mock("@/components/auth/auth-split", () => ({
  AUTH_LINK: "",
  AuthHeading: () => null,
  AuthSplit: ({ children }: { readonly children: ReactNode }) => <main>{children}</main>,
  SocialButtons: () => null,
  authPill: () => "",
}));

const { LoginScreen } = await import("@/components/auth/login-screen");

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("oauthErrorMessage", () => {
  it.each([
    ["access_denied", "oauthCancelled"],
    ["user_cancelled_authorize", "oauthCancelled"],
    ["state_mismatch", "oauthExpired"],
    ["please_restart_the_process", "oauthExpired"],
    ["email_not_found", "oauthNoEmail"],
    ["email_not_verified", "oauthNoEmail"],
    ["account_not_linked", "oauthAccountExists"],
    ["account_already_linked_to_different_user", "oauthAccountExists"],
    ["something_new", "oauthOther"],
    ["toString", "oauthOther"],
  ])("reads %s as %s", (code, message) => {
    expect(oauthErrorMessage(code)).toBe(message);
  });
});

describe("back from a provider with an error", () => {
  it.each([
    ["en", en],
    ["th", th],
  ] as const)("says what to do in %s, never the code or the provider's words", async (locale, messages) => {
    window.history.replaceState(null, "", "/login?error=state_mismatch&error_description=provider+said+so");
    render(
      <NextIntlClientProvider formats={formats} locale={locale} messages={messages} timeZone="Asia/Bangkok">
        <LoginScreen />
      </NextIntlClientProvider>,
    );
    expect(await screen.findByText(messages.loginErrors.oauthExpired)).toBeTruthy();
    expect(screen.getByText(messages.loginErrors.oauthTitle)).toBeTruthy();
    expect(document.body.textContent).not.toContain("state_mismatch");
    expect(document.body.textContent).not.toContain("provider said so");
  });
});
