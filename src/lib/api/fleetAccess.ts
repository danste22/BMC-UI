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
  delete: (
    url: string,
    config: { data: unknown }
  ) => Promise<{ data: unknown; status: number }>;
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
  /** A page of HTML: an older daemon's, or the gateway's to sign in. */
  | { state: "oldOrSignedOut"; account: string | null }
  | { state: "signedOut" }
  | { state: "noAnswer" }
  | { state: "failed"; account: string | null; message: string };

export type SkipReason =
  | "loading"
  | "noAnswer"
  | "factory"
  | "tooOld"
  | "oldOrSignedOut"
  | "signedOut"
  | "readFailed";

export type Outcome =
  | { kind: "done" }
  | { kind: "already" }
  /** `atRead`: the board was not asked; its list did not have the key. */
  | { kind: "absent"; atRead?: true }
  /** The gateway no longer knows the operator. */
  | { kind: "signedOut" }
  /** `message` is null for an answer that is a page of HTML. */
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

function isHtml(data: unknown): boolean {
  return typeof data === "string" && data.trimStart().startsWith("<");
}

/** A 2xx answer that is not the daemon's own for this call. */
function unexpected(data: unknown): Outcome {
  return isHtml(data)
    ? { kind: "refused", message: null }
    : // It says neither yes nor no: the change MAY have been made.
      { kind: "noAnswer" };
}

function failure(error: unknown, now: number = Date.now()): Outcome {
  if (isSilence(error)) return { kind: "noAnswer" };
  if (responseOf(error)?.status === 401) return { kind: "signedOut" };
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
      return {
        state: isHtml(data) ? "oldOrSignedOut" : "tooOld",
        account: null,
      };
    }
    account = access.local_account;
    if (access.factory_password === true) {
      return { state: "factory", account };
    }
    const answer = (await api.get(SSH_KEYS_PATH)).data;
    const listing = sshKeyListing(answer);
    if (!listing) {
      return {
        state: isHtml(answer) ? "oldOrSignedOut" : "tooOld",
        account,
      };
    }
    return {
      state: "ready",
      account,
      keys: listing.keys,
      unreadable: listing.unreadable_lines,
    };
  } catch (error) {
    if (isSilence(error)) return { state: "noAnswer" };
    if (responseOf(error)?.status === 401) return { state: "signedOut" };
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
    if (typeof added !== "boolean") return unexpected(data);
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
    const { data, status } = await api.delete(SSH_KEYS_PATH, {
      data: { fingerprint },
    });
    // The daemon's own answer: 200 with how many lines it took away.
    const removed = (data as { removed?: unknown } | null)?.removed;
    if (status === 200 && typeof removed === "number") return { kind: "done" };
    return unexpected(data);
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
    return unexpected(data);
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

/**
 * A removal as it was confirmed: what the dialog names and what the run does.
 * Made once, when the removal is asked for, and never computed again.
 */
export interface RemovalPlan {
  fingerprint: string;
  /** The boards of the run, in the order given. */
  ids: string[];
  /** These get the DELETE. */
  remove: string[];
  /** Selected, but not asked: not ready. */
  skipped: { id: string; reason: SkipReason }[];
  /** Selected and ready, without the key. */
  absent: string[];
  /** Of `remove`: the boards that lose their last key. */
  lastKey: string[];
  /** Of `remove`: the same, where some lines cannot be read. */
  lastReadableKey: string[];
}

export function planRemoval(
  selected: string[],
  reads: Record<string, BoardRead>,
  /** Boards that are being read: what is known of them may be old. */
  reading: ReadonlySet<string>,
  fingerprint: string
): RemovalPlan {
  const plan: RemovalPlan = {
    fingerprint,
    ids: [...selected],
    remove: [],
    skipped: [],
    absent: [],
    lastKey: [],
    lastReadableKey: [],
  };
  for (const id of selected) {
    const read: BoardRead = reads[id] ?? { state: "loading" };
    if (reading.has(id) || read.state !== "ready") {
      const reason = reading.has(id) ? "loading" : keysBlocked(read)!;
      plan.skipped.push({ id, reason });
    } else if (!read.keys.some((key) => key.fingerprint === fingerprint)) {
      plan.absent.push(id);
    } else {
      plan.remove.push(id);
      if (isLastKey(read.keys, fingerprint)) {
        const list = read.unreadable.length
          ? plan.lastReadableKey
          : plan.lastKey;
        list.push(id);
      }
    }
  }
  return plan;
}

export function removalSteps(
  plan: RemovalPlan,
  apiFor: (id: string) => BoardApi
): [string, Step][] {
  return plan.ids.map((id) => {
    if (plan.remove.includes(id)) {
      const api = apiFor(id);
      return [id, { call: () => removeKey(api, plan.fingerprint) }];
    }
    const skip = plan.skipped.find((s) => s.id === id);
    return [
      id,
      skip
        ? skipped(skip.reason)
        : { outcome: { kind: "absent", atRead: true } },
    ];
  });
}

export function passwordStep(
  read: BoardRead,
  api: BoardApi,
  passwords: { current: string; next: string }
): Step {
  if (
    read.state === "loading" ||
    read.state === "noAnswer" ||
    read.state === "signedOut"
  ) {
    return skipped(read.state);
  }
  const { account } = read;
  if (account === null) {
    return skipped(read.state === "failed" ? "readFailed" : keysBlocked(read)!);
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
 * The boards selected, of those the configuration lists now. `stored` is null
 * until a selection is made: then all of them are.
 */
export function selectedBoards(
  stored: readonly string[] | null,
  boards: string[]
): string[] {
  return stored === null ? boards : boards.filter((id) => stored.includes(id));
}

/**
 * The selection and the last run of each action. Held outside the page, so
 * that results which arrive after it was left are there when it is opened
 * again, and a second try does not reach the boards that are done.
 */
export function createRunStore() {
  let runs: Runs = {};
  let selection: readonly string[] | null = null;
  const listeners = new Set<() => void>();
  const tell = () => {
    for (const listener of listeners) listener();
  };
  const put = (action: Action, run: Run) => {
    runs = { ...runs, [action]: run };
    tell();
  };
  return {
    runs: () => runs,
    selection: () => selection,
    select: (ids: string[]) => {
      selection = [...ids];
      tell();
    },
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
