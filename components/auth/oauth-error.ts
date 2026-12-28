/**
 * What to tell someone a provider sent back with `/login?error=<code>`.
 *
 * The code is better-auth's or the provider's own and means nothing to a
 * reader, so it only picks the advice: neither it nor `error_description` is
 * ever shown.
 */
const MESSAGES = {
  // The reader pressed cancel on the consent page (Apple has its own word).
  access_denied: "oauthCancelled",
  user_cancelled_authorize: "oauthCancelled",
  // The attempt is too old, or its cookie is gone.
  state_mismatch: "oauthExpired",
  state_not_found: "oauthExpired",
  state_security_mismatch: "oauthExpired",
  state_invalid: "oauthExpired",
  please_restart_the_process: "oauthExpired",
  invalid_code: "oauthExpired",
  email_not_found: "oauthNoEmail",
  email_not_verified: "oauthNoEmail",
  account_not_linked: "oauthAccountExists",
  account_already_linked_to_different_user: "oauthAccountExists",
} as const;

export type OAuthErrorMessage = (typeof MESSAGES)[keyof typeof MESSAGES] | "oauthOther";

export function oauthErrorMessage(code: string): OAuthErrorMessage {
  // `Object.hasOwn`, so `?error=toString` is not read off the prototype.
  return Object.hasOwn(MESSAGES, code) ? MESSAGES[code as keyof typeof MESSAGES] : "oauthOther";
}
