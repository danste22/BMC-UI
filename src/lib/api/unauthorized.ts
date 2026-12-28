/**
 * What a 401 means, kept free of React so `npm test` can run it.
 *
 * On the board's own interface a 401 means the board no longer knows this
 * session token -- it expired, or the password was changed, which drops every
 * session -- so the session is cleared and the login page shown. The fleet
 * talks to several boards; one of them refusing is that board's problem.
 *
 * POST `/bmc/authenticate` is the login call. A bmcd that still answers 403
 * for a refused login never reached this path. A later bmcd that answers 401
 * or 400 for that same refusal must not be treated as a dead session:
 * clearing it reloads the login page and hides "Invalid username or password".
 */

export type UnauthorizedPolicy = "logout" | "ignore";

/** The path `useLoginMutation` posts to, relative to the API base. */
export const LOGIN_PATH = "/bmc/authenticate";

/** Whether this request is the login call. */
export function isLoginCall(url: string | undefined): boolean {
  if (!url) return false;
  const path = url.split("?")[0] ?? "";
  return path === LOGIN_PATH || path.endsWith(LOGIN_PATH);
}

/**
 * Whether this failed request should clear the session.
 *
 * Login answers -- 403 from a current bmcd, 401 or 400 from a later one --
 * stay on the sign-in form. Any other 401 on a page that holds its own
 * session still ends that session.
 */
export function sessionEndedBy(
  status: number | undefined,
  url: string | undefined,
  unauthorized: UnauthorizedPolicy
): boolean {
  if (status !== 401) return false;
  if (unauthorized !== "logout") return false;
  if (isLoginCall(url)) return false;
  return true;
}
