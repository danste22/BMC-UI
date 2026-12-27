/**
 * SSH keys and the password on several boards at once, kept free of React so
 * `npm test` can run it.
 *
 * Every board is asked on its own, and every board gets its own result. One
 * that fails or hangs holds back none of the others, and nothing is sent a
 * second time by itself. A result carries no password and no key, and no
 * error object, which would hold the request that was sent.
 */
import type { AxiosError } from "axios";

import { bmcdMessage } from "./bmcdMessage.ts";
import { isUnanswered } from "./requestTimeout.ts";
import {
  isLastKey,
  SSH_KEYS_PATH,
  type SshKey,
  sshKeyListing,
} from "./sshKeys.ts";

export const ACCESS_PATH = "/bmc/access";
export const PASSWORD_PATH = "/bmc/access/password";

/** What this module needs of an axios instance for one board. */
export interface BoardApi {
  get: (url: string) => Promise<{ data: unknown }>;
  post: (
    url: string,
    body: unknown
  ) => Promise<{ data: unknown; status: number }>;
  delete: (url: string, config: { data: unknown }) => Promise<unknown>;
}

/**
 * What the page knows about one board. `account` is null when the board did
 * not say which account is its own: the password cannot be changed there.
 */
export type BoardRead =
  | { state: "loading" }
  | {
      state: "ready";
      account: string;
      keys: SshKey[];
      unreadable: number[];
    }
  | { state: "factory"; account: string }
  | { state: "tooOld"; account: string | null }
  | { state: "noAnswer" }
  | { state: "failed"; account: string | null; message: string };

export type SkipReason =
  "loading" | "noAnswer" | "factory" | "tooOld" | "readFailed";

export type Outcome =
  | { kind: "done" }
  | { kind: "already" }
  | { kind: "absent" }
  /** `message` is null for an answer that is an older daemon's page. */
  | { kind: "refused"; message: string | null; retryAt?: number }
  | { kind: "noAnswer" }
  | { kind: "skipped"; reason: SkipReason };

function responseOf(error: unknown) {
  return (error as AxiosError | null)?.response;
}

/** No word from the board: nothing at all, or only the gateway before it. */
function isSilence(error: unknown): boolean {
  if (isUnanswered(error)) return true;
  const status = responseOf(error)?.status;
  return status === 502 || status === 503 || status === 504;
}

/** `Retry-After`, as the moment from which the board will listen again. */
function retryAt(error: unknown, now: number): number | undefined {
  const response = responseOf(error);
  if (response?.status !== 429) return undefined;
  const value = (response.headers as Record<string, unknown> | undefined)?.[
    "retry-after"
  ];
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const seconds = Number(value);
  const at = Number.isFinite(seconds)
    ? now + seconds * 1000
    : Date.parse(String(value));
  return Number.isNaN(at) ? undefined : at;
}

function failure(error: unknown, now: number = Date.now()): Outcome {
  if (isSilence(error)) return { kind: "noAnswer" };
  const at = retryAt(error, now);
  return {
    kind: "refused",
    message: bmcdMessage(error as Error),
    ...(at === undefined ? {} : { retryAt: at }),
  };
}

/** Which board this is and which keys it holds. Never rejects. */
export async function readBoard(api: BoardApi): Promise<BoardRead> {
  let account: string | null = null;
  try {
    const { data } = await api.get(ACCESS_PATH);
    const access = data as {
      local_account?: unknown;
      factory_password?: unknown;
    } | null;
    if (typeof access?.local_account !== "string") {
      return { state: "tooOld", account: null };
    }
    account = access.local_account;
    if (access.factory_password === true) {
      return { state: "factory", account };
    }
    const listing = sshKeyListing((await api.get(SSH_KEYS_PATH)).data);
    return listing
      ? {
          state: "ready",
          account,
          keys: listing.keys,
          unreadable: listing.unreadable_lines,
        }
      : { state: "tooOld", account };
  } catch (error) {
    if (isSilence(error)) return { state: "noAnswer" };
    if (responseOf(error)?.status === 404) return { state: "tooOld", account };
    return {
      state: "failed",
      account,
      message: bmcdMessage(error as Error),
    };
  }
}

export async function addKey(api: BoardApi, key: string): Promise<Outcome> {
  try {
    const { data } = await api.post(SSH_KEYS_PATH, { key });
    const added = (data as { added?: unknown } | null)?.added;
    if (typeof added !== "boolean") return { kind: "refused", message: null };
    return { kind: added ? "done" : "already" };
  } catch (error) {
    return failure(error);
  }
}

export async function removeKey(
  api: BoardApi,
  fingerprint: string
): Promise<Outcome> {
  try {
    await api.delete(SSH_KEYS_PATH, { data: { fingerprint } });
    return { kind: "done" };
  } catch (error) {
    if (responseOf(error)?.status === 404) return { kind: "absent" };
    return failure(error);
  }
}

export async function changePassword(
  api: BoardApi,
  body: { username: string; current_password: string; new_password: string },
  now?: number
): Promise<Outcome> {
  try {
    const { data, status } = await api.post(PASSWORD_PATH, body);
    // Only the board's own answer, 204, is a change that was made.
    if (status === 204) return { kind: "done" };
    // A page of HTML is a daemon without the call.
    if (typeof data === "string" && data.trimStart().startsWith("<")) {
      return { kind: "refused", message: null };
    }
    // Anything else says neither yes nor no: it MAY have been made.
    return { kind: "noAnswer" };
  } catch (error) {
    return failure(error, now);
  }
}

/** What to do with one board: ask it, or say why it is not asked. */
export type Step = { call: () => Promise<Outcome> } | { outcome: Outcome };

const skipped = (reason: SkipReason): Step => ({
  outcome: { kind: "skipped", reason },
});

/** Why the keys of this board cannot be changed, or null when they can. */
function keysBlocked(read: BoardRead): SkipReason | null {
  if (read.state === "ready") return null;
  return read.state === "failed" ? "readFailed" : read.state;
}

export function addStep(read: BoardRead, api: BoardApi, key: string): Step {
  const reason = keysBlocked(read);
  return reason ? skipped(reason) : { call: () => addKey(api, key) };
}

export function removeStep(
  read: BoardRead,
  api: BoardApi,
  fingerprint: string
): Step {
  if (read.state !== "ready") return skipped(keysBlocked(read)!);
  return read.keys.some((key) => key.fingerprint === fingerprint)
    ? { call: () => removeKey(api, fingerprint) }
    : { outcome: { kind: "absent" } };
}

export function passwordStep(
  read: BoardRead,
  api: BoardApi,
  passwords: { current: string; next: string }
): Step {
  if (read.state === "loading") return skipped("loading");
  if (read.state === "noAnswer") return skipped("noAnswer");
  const { account } = read;
  if (account === null) {
    return skipped(read.state === "tooOld" ? "tooOld" : "readFailed");
  }
  return {
    call: () =>
      changePassword(api, {
        username: account,
        current_password: passwords.current,
        new_password: passwords.next,
      }),
  };
}

/**
 * All boards at once. `report` is told of each board as soon as that board is
 * finished, so a slow one is the only one still waiting.
 */
export async function runOnBoards(
  steps: [string, Step][],
  report: (id: string, outcome: Outcome) => void
): Promise<Record<string, Outcome>> {
  const results = await Promise.all(
    steps.map(async ([id, step]) => {
      let outcome: Outcome;
      try {
        outcome = "call" in step ? await step.call() : step.outcome;
      } catch (error) {
        outcome = failure(error);
      }
      report(id, outcome);
      return [id, outcome] as const;
    })
  );
  return Object.fromEntries(results);
}

/** Whether nothing is left to do on a board with this result. */
export function isSettled(outcome: Outcome): boolean {
  return (
    outcome.kind === "done" ||
    outcome.kind === "already" ||
    outcome.kind === "absent"
  );
}

/**
 * The boards of a run that are not done. They alone stay selected; when there
 * are none, the selection is left as it was.
 */
export function notDone(
  ids: string[],
  results: Record<string, Outcome>
): string[] {
  return ids.filter((id) => {
    const outcome = results[id];
    return outcome === undefined || !isSettled(outcome);
  });
}

/** One way the boards hold a key: its comment and the marks on its line. */
export interface KeyVariant {
  comment: string;
  options: boolean;
  certAuthority: boolean;
  boards: string[];
}

export interface JoinedKey {
  fingerprint: string;
  type: string;
  /** More than one: the boards do not hold the same line for this key. */
  variants: KeyVariant[];
  on: string[];
  /** Boards whose list was read and does not have it. */
  missing: string[];
}

/** One list for all boards, joined by fingerprint. */
export function joinKeys(boards: [string, BoardRead][]): JoinedKey[] {
  const joined = new Map<string, JoinedKey>();
  const listed: string[] = [];
  for (const [id, read] of boards) {
    if (read.state !== "ready") continue;
    listed.push(id);
    for (const key of read.keys) {
      let row = joined.get(key.fingerprint);
      if (!row) {
        row = {
          fingerprint: key.fingerprint,
          type: key.type,
          variants: [],
          on: [],
          missing: [],
        };
        joined.set(key.fingerprint, row);
      }
      if (!row.on.includes(id)) row.on.push(id);
      let variant = row.variants.find(
        (v) =>
          v.comment === key.comment &&
          v.options === key.options &&
          v.certAuthority === key.cert_authority
      );
      if (!variant) {
        variant = {
          comment: key.comment,
          options: key.options,
          certAuthority: key.cert_authority,
          boards: [],
        };
        row.variants.push(variant);
      }
      if (!variant.boards.includes(id)) variant.boards.push(id);
    }
  }
  const rows = [...joined.values()];
  for (const row of rows) {
    row.missing = listed.filter((id) => !row.on.includes(id));
  }
  return rows;
}

/** Which of these boards would lose their last readable key. */
export function lastKeyBoards(
  ids: string[],
  reads: Record<string, BoardRead>,
  fingerprint: string
): string[] {
  return ids.filter((id) => {
    const read = reads[id];
    return (
      read?.state === "ready" &&
      read.keys.some((key) => key.fingerprint === fingerprint) &&
      isLastKey(read.keys, fingerprint)
    );
  });
}

export type Action = "add" | "remove" | "password";

/**
 * What is kept of a run: which boards, how each ended, and for a removal the
 * fingerprint. Never a key's text or a password.
 */
export interface Run {
  /** The boards of the run; one without a result is still being asked. */
  ids: string[];
  results: Record<string, Outcome>;
  fingerprint?: string;
}

export type Runs = Partial<Record<Action, Run>>;

/**
 * The last run of each action. Held outside the page, so that results which
 * arrive after it was left are there when it is opened again.
 */
export function createRunStore() {
  let runs: Runs = {};
  const listeners = new Set<() => void>();
  const put = (action: Action, run: Run) => {
    runs = { ...runs, [action]: run };
    for (const listener of listeners) listener();
  };
  return {
    runs: () => runs,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start: (action: Action, ids: string[], fingerprint?: string) =>
      put(action, { ids, results: {}, fingerprint }),
    report: (action: Action, id: string, outcome: Outcome) => {
      const run = runs[action];
      if (run) {
        put(action, { ...run, results: { ...run.results, [id]: outcome } });
      }
    },
  };
}

/**
 * One run at a time. Held outside the page, so that leaving the page and
 * coming back does not allow a second run beside the first.
 */
export function createRunGate() {
  let busy = false;
  const listeners = new Set<() => void>();
  const set = (value: boolean) => {
    busy = value;
    for (const listener of listeners) listener();
  };
  return {
    busy: () => busy,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /** False when a run is going on already. */
    begin: () => {
      if (busy) return false;
      set(true);
      return true;
    },
    end: () => set(false),
  };
}
