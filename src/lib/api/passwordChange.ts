/**
 * Changing a password, kept free of React so `npm test` can run it.
 *
 * The POST is the change. It is not, by itself, the page being done. The
 * factory-password gate stands in for the whole layout while the cached
 * `/bmc/access` document says `factory_password`, and the daemon clears that
 * flag on the next read of it. That read happens only after the POST
 * succeeded, and the change counts as done only when the document comes back
 * without the flag still set. The gate then shows the page login already
 * selected.
 *
 * That is a page a gateway vouches for, whose identity survives the change.
 * A page that signed in with a password does not get that far: the daemon
 * drops every session when the password changes, the caller's included (bmcd
 * 2.48.0), so its reread is answered 401. There the 401 is the change having
 * worked. The request layer clears the session and loads the login page, and
 * a note left in sessionStorage lets that page say why it is there, because
 * a toast does not outlive a page load.
 *
 * Any other read that fails, or that comes back with the flag still set, is an error.
 * The password is already saved on the board. Treating that as success would
 * clear the form and say "password changed" while the gate stayed up.
 */

/**
 * The daemon's own rule, restated so the button is disabled rather than
 * pressed and refused.
 *
 * Twelve CHARACTERS: a passphrase is not shorter for being written in an
 * alphabet with wider codepoints, so count the way the daemon counts.
 */
const MIN_PASSWORD_LENGTH = 12;

/** What the three fields of a password form allow. */
export function passwordRules(current: string, next: string, again: string) {
  const longEnough = [...next].length >= MIN_PASSWORD_LENGTH;
  const matches = next !== "" && next === again;
  return {
    longEnough,
    matches,
    canChange: current !== "" && longEnough && matches && next !== current,
  };
}

/** The access document the factory-password gate reads. */
export const ACCESS_QUERY_KEY = ["access"] as const;

/**
 * Toast title when the password POST succeeded and this page could not show
 * the result. English lives in `en.ts`; other locales fall back to it.
 */
export const PASSWORD_SAVED_NOT_RELOADED = "access.passwordSavedNotReloaded";

/**
 * Reported through the mutation error path. `errorTitle` is the whole toast:
 * the message is empty so the key is not printed again underneath it, and so
 * a network error from the reread is not reported as "the board did not
 * answer" — that report says the change may not have been applied, and this
 * one was.
 */
export class PasswordSavedNotReloaded extends Error {
  readonly errorTitle = PASSWORD_SAVED_NOT_RELOADED;
  constructor() {
    super("");
    this.name = "PasswordSavedNotReloaded";
  }
}

const NOTE_KEY = "bmc-password-changed";

/** The parts of `Storage` the note needs, so a test can pass a plain object. */
type NoteStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/**
 * The note from the page that changed the password to the login page. It
 * carries no name and no password, and it goes away at the next sign-in.
 * Storage that is refused (a private window) costs the sentence, nothing else.
 */
export const passwordChangedNote = {
  leave(storage?: NoteStorage) {
    try {
      (storage ?? window.sessionStorage).setItem(NOTE_KEY, "1");
    } catch {
      /* no storage, no sentence */
    }
  },
  clear(storage?: NoteStorage) {
    try {
      (storage ?? window.sessionStorage).removeItem(NOTE_KEY);
    } catch {
      /* no storage, no sentence */
    }
  },
  isLeft(storage?: NoteStorage): boolean {
    try {
      return (storage ?? window.sessionStorage).getItem(NOTE_KEY) !== null;
    } catch {
      return false;
    }
  },
};

function isUnauthorized(error: unknown): boolean {
  return (
    (error as { response?: { status?: unknown } } | null)?.response?.status ===
    401
  );
}

/**
 * POST the new password, then reread access.
 *
 * Rejects with the POST's own error when that fails, and does not reread.
 * Rejects with `PasswordSavedNotReloaded` when the reread fails or the
 * document still says `factory_password`. Resolves when the document lets
 * the gate stand down (`factory_password` absent or not true), or, with
 * `ownSession`, when the reread is a 401.
 *
 * `ownSession` is given only where this page holds a session of its own. In
 * the fleet a 401 is not a session ending and no login page follows it, so
 * there it stays a reread that failed.
 *
 * The note is left before the reread, not after its 401: another poll can be
 * refused first and load the login page while the reread is on its way.
 */
export async function completePasswordChange(deps: {
  post: () => Promise<unknown>;
  refetchAccess: (
    queryKey: typeof ACCESS_QUERY_KEY
  ) => Promise<{ factory_password?: boolean } | undefined>;
  ownSession?: { leaveNote: () => void; clearNote: () => void };
}): Promise<void> {
  await deps.post();
  deps.ownSession?.leaveNote();
  let document: { factory_password?: boolean } | undefined;
  try {
    document = await deps.refetchAccess(ACCESS_QUERY_KEY);
  } catch (error) {
    if (deps.ownSession && isUnauthorized(error)) return;
    throw new PasswordSavedNotReloaded();
  }
  // Answered, so the session is still good and nobody is sent to log in.
  deps.ownSession?.clearNote();
  if (document == null || document.factory_password === true) {
    throw new PasswordSavedNotReloaded();
  }
}
