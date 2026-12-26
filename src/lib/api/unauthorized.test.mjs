import assert from "node:assert/strict";
import { test } from "node:test";

import { isLoginCall, LOGIN_PATH, sessionEndedBy } from "./unauthorized.ts";

const LOGIN = LOGIN_PATH;
const ABOUT = "/bmc/about";

test("the login path is the authenticate call the sign-in form posts", () => {
  assert.equal(LOGIN_PATH, "/bmc/authenticate");
  assert.equal(isLoginCall("/bmc/authenticate"), true);
  assert.equal(isLoginCall("/api/bmc/authenticate"), true);
  assert.equal(isLoginCall("/bmc/authenticate?x=1"), true);
  assert.equal(isLoginCall("/bmc/about"), false);
  assert.equal(isLoginCall(undefined), false);
});

for (const status of [403, 401, 400]) {
  test(`a login answered ${status} is not a dead session`, () => {
    assert.equal(sessionEndedBy(status, LOGIN, "logout"), false);
  });
}

test("a 401 on any other call still ends a session this page holds", () => {
  assert.equal(sessionEndedBy(401, ABOUT, "logout"), true);
});

test("behind a gateway a 401 is that board's problem, not a logout", () => {
  assert.equal(sessionEndedBy(401, ABOUT, "ignore"), false);
  assert.equal(sessionEndedBy(401, LOGIN, "ignore"), false);
});

test("a 403 or 400 on a call that is not login does not end the session", () => {
  assert.equal(sessionEndedBy(403, ABOUT, "logout"), false);
  assert.equal(sessionEndedBy(400, ABOUT, "logout"), false);
});
