import assert from "node:assert/strict";
import { test } from "node:test";

import { nodesOnReboot, rebootAnswerStaleTime } from "./boardRevision.ts";

test("a v2.4 may power-cycle the nodes on a BMC restart", () => {
  for (const revision of ["v2.4", "v2.4.0", "v2.4.1", "2.4.3", "V2.4.1"]) {
    assert.equal(nodesOnReboot(revision), "may_power_cycle", revision);
  }
});

test("a known revision is kept, an unknown answer is asked again", () => {
  assert.equal(rebootAnswerStaleTime("keep_running"), Infinity);
  assert.equal(rebootAnswerStaleTime("may_power_cycle"), Infinity);
  assert.equal(rebootAnswerStaleTime("unknown"), 0);
  assert.equal(rebootAnswerStaleTime(undefined), 0);
});

test("a v2.5 keeps its nodes running", () => {
  for (const revision of ["v2.5", "v2.5.2", "2.5.0"]) {
    assert.equal(nodesOnReboot(revision), "keep_running", revision);
  }
});

test("an unknown or unreadable revision is neither claim", () => {
  for (const revision of [
    undefined,
    null,
    "",
    "   ",
    "v2.6.0",
    "v2.40",
    "v3.0",
    "v2",
    "v2.",
    "turing",
    24,
    {},
  ]) {
    assert.equal(nodesOnReboot(revision), "unknown", String(revision));
  }
});

test("a NUL-padded EEPROM field still reads", () => {
  assert.equal(nodesOnReboot("v2.4.1\u0000\u0000\u0000"), "may_power_cycle");
  assert.equal(nodesOnReboot("\u0000\u0000"), "unknown");
});
