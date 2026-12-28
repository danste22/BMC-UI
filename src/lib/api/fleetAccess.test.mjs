import assert from "node:assert/strict";
import { test } from "node:test";

import { parseHash, toHash } from "../../fleet/route.ts";
import {
  addKey,
  addStep,
  changePassword,
  createRunGate,
  createRunStore,
  isSettled,
  joinKeys,
  notDone,
  passwordStep,
  planRemoval,
  readBoard,
  removalSteps,
  removeKey,
  runOnBoards,
  selectedBoards,
} from "./fleetAccess.ts";
import { passwordRules } from "./passwordChange.ts";

const sshKey = (fingerprint, comment = "you@example.com") => ({
  fingerprint,
  type: "ssh-ed25519",
  comment,
  bits: 256,
  options: false,
  cert_authority: false,
});

const ready = (...keys) => ({
  state: "ready",
  account: "root",
  keys,
  unreadable: [],
});

/** What axios rejects with: an answer with a status, or none at all. */
const refusal = (status, result, headers = {}) =>
  Object.assign(new Error(`status ${status}`), {
    isAxiosError: true,
    response: { status, headers, data: { response: [{ result }] } },
  });

const timeout = () =>
  Object.assign(new Error("timeout of 15000ms exceeded"), {
    isAxiosError: true,
    code: "ECONNABORTED",
  });

/** A board that answers each call with what the test gives it. */
function board(answers = {}) {
  const calls = [];
  const call = async (method, url, body) => {
    calls.push({ method, url, body });
    const answer = answers[`${method} ${url}`];
    if (answer instanceof Error) throw answer;
    // The daemon answers 204 to a password change, and says of a removal how
    // many lines it took away.
    return {
      data:
        answer === undefined && method === "delete"
          ? { keys: 0, removed: 1 }
          : answer,
      status: url === PASSWORD ? 204 : 200,
    };
  };
  return {
    calls,
    get: (url) => call("get", url),
    post: (url, body) => call("post", url, body),
    delete: (url, config) => call("delete", url, config.data),
  };
}

const ACCESS = "/bmc/access";
const KEYS = "/bmc/access/ssh-keys";
const PASSWORD = "/bmc/access/password";

const access = (factory_password = false) => ({
  local_account: "root",
  factory_password,
});

const listing = (...keys) => ({ keys, unreadable_lines: [] });

test("the access page has an address of its own, and the others keep theirs", () => {
  assert.deepEqual(parseHash("#/?page=access"), {
    board: null,
    tab: "",
    page: "access",
  });
  assert.equal(toHash(parseHash("#/?page=access")), "#/?page=access");
  assert.deepEqual(parseHash("#/"), { board: null, tab: "" });
  assert.deepEqual(parseHash("#/?node=1"), { board: null, tab: "" });
  assert.equal(parseHash("#/access").board, "access");
  assert.equal(parseHash("#/board-a?page=access").board, "board-a");
  assert.equal(
    toHash(parseHash("#/board-a/console?node=3")),
    "#/board-a/console?node=3"
  );
});

test("a board is read as ready, factory, too old or silent", async () => {
  assert.deepEqual(
    await readBoard(
      board({
        [`get ${ACCESS}`]: access(),
        [`get ${KEYS}`]: listing(sshKey("A")),
      })
    ),
    ready(sshKey("A"))
  );
  const factory = board({ [`get ${ACCESS}`]: access(true) });
  assert.deepEqual(await readBoard(factory), {
    state: "factory",
    account: "root",
  });
  assert.equal(factory.calls.length, 1);
  assert.deepEqual(await readBoard(board({ [`get ${ACCESS}`]: timeout() })), {
    state: "noAnswer",
  });
});

test("old firmware by 404; a page of HTML may be the sign-in, too", async () => {
  for (const [answer, state] of [
    [refusal(404, "no"), "tooOld"],
    ["<!doctype html>", "oldOrSignedOut"],
  ]) {
    assert.deepEqual(
      await readBoard(
        board({ [`get ${ACCESS}`]: access(), [`get ${KEYS}`]: answer })
      ),
      { state, account: "root" }
    );
    assert.deepEqual(await readBoard(board({ [`get ${ACCESS}`]: answer })), {
      state,
      account: null,
    });
  }
  const api = board();
  assert.deepEqual(addStep({ state: "tooOld", account: "root" }, api, "k"), {
    outcome: { kind: "skipped", reason: "tooOld" },
  });
  assert.deepEqual(
    passwordStep({ state: "tooOld", account: null }, api, {
      current: "a",
      next: "b",
    }),
    { outcome: { kind: "skipped", reason: "tooOld" } }
  );
  assert.equal(api.calls.length, 0);
});

test("a factory board refuses keys, and takes a new password", async () => {
  const factory = { state: "factory", account: "root" };
  const api = board();
  assert.deepEqual(addStep(factory, api, "k"), {
    outcome: { kind: "skipped", reason: "factory" },
  });
  assert.deepEqual(
    planRemoval(["board-a"], { "board-a": factory }, new Set(), "A").skipped,
    [{ id: "board-a", reason: "factory" }]
  );
  const step = passwordStep(factory, api, { current: "old", next: "new" });
  assert.deepEqual(await step.call(), { kind: "done" });
  assert.deepEqual(api.calls, [
    {
      method: "post",
      url: PASSWORD,
      body: {
        username: "root",
        current_password: "old",
        new_password: "new",
      },
    },
  ]);
});

test("a partial failure: every board has its own result", async () => {
  const reads = ready();
  const good = board({ [`post ${KEYS}`]: { added: true } });
  const had = board({ [`post ${KEYS}`]: { added: false } });
  const full = board({ [`post ${KEYS}`]: refusal(507, "storage is full") });
  const old = board({ [`post ${KEYS}`]: "<!doctype html>" });
  const results = await runOnBoards(
    [
      ["good", addStep(reads, good, "k")],
      ["had", addStep(reads, had, "k")],
      ["full", addStep(reads, full, "k")],
      ["old", addStep(reads, old, "k")],
    ],
    () => {}
  );
  assert.deepEqual(results, {
    good: { kind: "done" },
    had: { kind: "already" },
    full: { kind: "refused", message: "storage is full" },
    old: { kind: "refused", message: null },
  });
  assert.deepEqual(notDone(["good", "had", "full", "old"], results), [
    "full",
    "old",
  ]);
});

test("a timeout is no answer, and a board that hangs holds back no other", async () => {
  let release;
  const hanging = {
    post: () => new Promise((resolve) => (release = resolve)),
  };
  const seen = [];
  let reported;
  const first = new Promise((resolve) => (reported = resolve));
  const run = runOnBoards(
    [
      ["hanging", addStep(ready(), hanging, "k")],
      ["slow", addStep(ready(), board({ [`post ${KEYS}`]: timeout() }), "k")],
    ],
    (id, outcome) => {
      seen.push([id, outcome.kind]);
      reported();
    }
  );
  await first;
  assert.deepEqual(seen, [["slow", "noAnswer"]]);
  release({ data: { added: true } });
  const results = await run;
  assert.deepEqual(notDone(["hanging", "slow"], results), ["slow"]);
});

test("a gateway that gave up is no answer, not a refusal", async () => {
  for (const status of [502, 503, 504]) {
    const api = board({ [`post ${PASSWORD}`]: refusal(status, "upstream") });
    assert.deepEqual(await changePassword(api, {}), { kind: "noAnswer" });
  }
});

test("only 204 is a changed password", async () => {
  const answering = (status, data) => ({
    post: async () => ({ status, data }),
  });
  assert.deepEqual(await changePassword(answering(204, ""), {}), {
    kind: "done",
  });
  assert.deepEqual(
    await changePassword(answering(200, "<!doctype html>"), {}),
    { kind: "refused", message: null }
  );
  for (const [status, data] of [
    [200, ""],
    [200, {}],
    [202, "accepted"],
  ]) {
    assert.deepEqual(await changePassword(answering(status, data), {}), {
      kind: "noAnswer",
    });
  }
});

test("the last run of each action is kept, and nothing that was sent", () => {
  const store = createRunStore();
  const seen = [];
  const stop = store.subscribe(() => seen.push(store.runs()));
  store.start("add", ["board-a", "board-b"]);
  store.report("add", "board-b", { kind: "noAnswer" });
  stop();
  // A result after the page was left is kept all the same.
  store.report("add", "board-a", { kind: "done" });
  store.start("remove", ["board-a"], "A");
  assert.equal(seen.length, 2);
  assert.deepEqual(store.runs(), {
    add: {
      ids: ["board-a", "board-b"],
      results: {
        "board-a": { kind: "done" },
        "board-b": { kind: "noAnswer" },
      },
      fingerprint: undefined,
    },
    remove: { ids: ["board-a"], results: {}, fingerprint: "A" },
  });
});

test("429 carries the time to try again, and nothing is retried", async () => {
  const api = board({
    [`post ${PASSWORD}`]: refusal(429, "too many tries", {
      "retry-after": "60",
    }),
  });
  assert.deepEqual(await changePassword(api, {}, 1000), {
    kind: "refused",
    message: "too many tries",
    retryAt: 61_000,
  });
  assert.equal(api.calls.length, 1);
});

test("the wrong password on one of three boards leaves that one selected", async () => {
  const wrong = "The current password is wrong";
  const boards = {
    "board-a": board({ [`post ${PASSWORD}`]: "" }),
    "board-b": board({ [`post ${PASSWORD}`]: refusal(403, wrong) }),
    "board-c": board({ [`post ${PASSWORD}`]: "" }),
  };
  const passwords = { current: "secret-current", next: "secret-next-one" };
  const results = await runOnBoards(
    Object.entries(boards).map(([id, api]) => [
      id,
      passwordStep(ready(), api, passwords),
    ]),
    () => {}
  );
  assert.deepEqual(results["board-b"], { kind: "refused", message: wrong });
  assert.deepEqual(notDone(Object.keys(boards), results), ["board-b"]);
  assert.equal(JSON.stringify(results).includes("secret-"), false);
  for (const api of Object.values(boards)) assert.equal(api.calls.length, 1);
});

test("keys are joined by fingerprint, and two comments are both kept", () => {
  const rows = joinKeys([
    ["board-a", ready(sshKey("A", "laptop"), sshKey("B"))],
    ["board-b", ready(sshKey("A", "old laptop"))],
    ["board-c", { state: "noAnswer" }],
  ]);
  assert.equal(rows.length, 2);
  assert.deepEqual(
    rows[0].variants.map((v) => [v.comment, v.boards]),
    [
      ["laptop", ["board-a"]],
      ["old laptop", ["board-b"]],
    ]
  );
  assert.deepEqual(rows[0].missing, []);
  assert.deepEqual(rows[1].on, ["board-a"]);
  // A board that was not read is not said to miss anything.
  assert.deepEqual(rows[1].missing, ["board-b"]);
});

test("the last key on one board only is that board's warning", async () => {
  const reads = {
    "board-a": ready(sshKey("A"), sshKey("B")),
    "board-b": ready(sshKey("A")),
    "board-c": ready(sshKey("B")),
  };
  const plan = planRemoval(Object.keys(reads), reads, new Set(), "A");
  assert.deepEqual(plan.remove, ["board-a", "board-b"]);
  assert.deepEqual(plan.lastKey, ["board-b"]);
  assert.deepEqual(plan.absent, ["board-c"]);

  const unread = { ...reads["board-b"], unreadable: [3] };
  const other = planRemoval(["board-b"], { "board-b": unread }, new Set(), "A");
  assert.deepEqual(other.lastReadableKey, ["board-b"]);
  assert.deepEqual(other.lastKey, []);

  const gone = board({ [`delete ${KEYS}`]: refusal(404, "no such key") });
  assert.deepEqual(await removeKey(gone, "A"), { kind: "absent" });
  assert.deepEqual(gone.calls[0].body, { fingerprint: "A" });
});

test("a board that becomes ready after the plan was made gets no DELETE", async () => {
  const reads = {
    "board-a": ready(sshKey("A"), sshKey("B")),
    "board-b": { state: "loading" },
    "board-c": ready(sshKey("A")),
    "board-d": ready(sshKey("B")),
  };
  // board-c is being read again: what is shown of it may be old.
  const plan = planRemoval(
    Object.keys(reads),
    reads,
    new Set(["board-b", "board-c"]),
    "A"
  );
  const frozen = structuredClone(plan);
  reads["board-b"] = ready(sshKey("A"));
  reads["board-d"] = ready(sshKey("A"));

  const apis = Object.fromEntries(
    Object.keys(reads).map((id) => [id, board()])
  );
  const results = await runOnBoards(
    removalSteps(plan, (id) => apis[id]),
    () => {}
  );
  assert.deepEqual(plan, frozen);
  assert.deepEqual(results, {
    "board-a": { kind: "done" },
    "board-b": { kind: "skipped", reason: "loading" },
    "board-c": { kind: "skipped", reason: "loading" },
    // Not asked, so only what was read is known.
    "board-d": { kind: "absent", atRead: true },
  });
  assert.deepEqual(
    Object.values(apis).map((api) => api.calls.length),
    [1, 0, 0, 0]
  );
});

test("a removal is done only by the daemon's own answer", async () => {
  const answering = (status, data) => ({
    delete: async () => ({ status, data }),
  });
  assert.deepEqual(
    await removeKey(answering(200, { keys: 1, removed: 1 }), "A"),
    { kind: "done" }
  );
  assert.deepEqual(await removeKey(answering(200, "<!doctype html>"), "A"), {
    kind: "refused",
    message: null,
  });
  for (const [status, data] of [
    [200, ""],
    [200, {}],
    [204, ""],
    [202, { removed: 1 }],
  ]) {
    assert.deepEqual(await removeKey(answering(status, data), "A"), {
      kind: "noAnswer",
    });
  }
});

test("a 401 is the sign-in having ended, when reading and when changing", async () => {
  const ended = () => refusal(401, "Unauthorized");
  assert.deepEqual(await readBoard(board({ [`get ${ACCESS}`]: ended() })), {
    state: "signedOut",
  });
  assert.deepEqual(
    await readBoard(
      board({ [`get ${ACCESS}`]: access(), [`get ${KEYS}`]: ended() })
    ),
    { state: "signedOut" }
  );
  const api = board({
    [`post ${KEYS}`]: ended(),
    [`delete ${KEYS}`]: ended(),
    [`post ${PASSWORD}`]: ended(),
  });
  for (const outcome of [
    await addKey(api, "k"),
    await removeKey(api, "A"),
    await changePassword(api, {}),
  ]) {
    assert.deepEqual(outcome, { kind: "signedOut" });
    assert.equal(isSettled(outcome), false);
  }
  const skip = { outcome: { kind: "skipped", reason: "signedOut" } };
  const read = { state: "signedOut" };
  assert.deepEqual(addStep(read, api, "k"), skip);
  assert.deepEqual(passwordStep(read, api, {}), skip);
});

test("the selection is kept, and boards no longer configured drop out", async () => {
  const store = createRunStore();
  const all = ["board-a", "board-b", "board-c"];
  // A new page, as after a reload: all of them.
  assert.deepEqual(selectedBoards(store.selection(), all), all);
  store.select(["board-b", "board-c"]);
  assert.deepEqual(selectedBoards(store.selection(), all), [
    "board-b",
    "board-c",
  ]);
  assert.deepEqual(selectedBoards(store.selection(), ["board-a", "board-b"]), [
    "board-b",
  ]);
  store.select([]);
  assert.deepEqual(selectedBoards(store.selection(), all), []);
});

test("one run at a time", () => {
  const gate = createRunGate();
  const seen = [];
  gate.subscribe(() => seen.push(gate.busy()));
  assert.equal(gate.begin(), true);
  assert.equal(gate.begin(), false);
  gate.end();
  assert.equal(gate.begin(), true);
  assert.deepEqual(seen, [true, false, true]);
});

test("the password rules count characters", () => {
  const allows = (current, next) =>
    passwordRules(current, next, next).canChange;
  assert.equal(allows("a", "ą".repeat(11)), false);
  assert.equal(allows("a", "ą".repeat(12)), true);
  assert.equal(allows("", "x".repeat(12)), false);
});
