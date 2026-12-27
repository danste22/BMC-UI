import assert from "node:assert/strict";
import { test } from "node:test";

import { measure } from "./trafficHistory.ts";

const port = (name, carrier_changes, n = 0) => ({
  name,
  carrier_changes,
  rx_bytes: n * 125000,
  tx_bytes: n * 250000,
});

function snapshot(uptime, changes, node1, sample_ms = 500) {
  return {
    uptime,
    sample_ms,
    ports: [port("node1", changes), port("ge0", 0)],
    history: { node1, ge0: [[uptime, 0]] },
  };
}

test("a link drop and recovery keep the previous minute even with short replies", () => {
  const full = Array.from({ length: 60 }, (_, i) => [i + 1, 0]);
  const before = measure(snapshot(598.6, 3, full));
  const down = measure(snapshot(599.1, 4, [], 3000), before);
  assert.deepEqual(down.history.node1, []);
  assert.deepEqual(down.trend.node1, [...full.slice(1), [null, null]]);
  const up = measure(snapshot(601.1, 5, [[12, 4]]), down);
  assert.deepEqual(up.history.node1, [[12, 4]]);
  assert.deepEqual(up.trend.node1, [
    ...full.slice(3),
    [null, null],
    [null, null],
    [12, 4],
  ]);
  assert.deepEqual(up.trend.ge0, [
    [598.6, 0],
    [599.1, 0],
    [null, null],
    [601.1, 0],
  ]);
});

test("half-second updates change the live rate without rewriting earlier seconds", () => {
  const before = measure(
    snapshot(101.1, 1, [
      [1, 2],
      [3, 4],
    ])
  );
  const next = measure(snapshot(101.6, 2, [[null, null]]), before);
  assert.deepEqual(next.trend.node1, before.trend.node1);
  assert.deepEqual(next.history.node1, [[null, null]]);
  const resumed = measure(snapshot(102.1, 2, [[7, 8]]), next);
  assert.deepEqual(resumed.trend.node1, [
    [1, 2],
    [3, 4],
    [7, 8],
  ]);
  for (const uptime of [1, 162.1]) {
    const fresh = measure(snapshot(uptime, 2, [[9, 10]]), resumed);
    assert.deepEqual(fresh.trend.node1, [[9, 10]]);
  }
});

test("legacy counter-only replies rebase one port without dropping history", () => {
  const sample = (n, changes = 1) => ({
    uptime: n,
    ports: [port("ge0", changes, n), port("ge1", 0, n)],
  });
  let before = measure(sample(0));
  for (let n = 1; n <= 35; n++) before = measure(sample(n), before);
  const down = measure(sample(36, 2), before);
  assert.equal(down.history.ge0.length, 30);
  assert.deepEqual(down.history.ge0.slice(-2), [
    [1, 2],
    [null, null],
  ]);
  assert.deepEqual(down.history.ge1.at(-1), [1, 2]);
  assert.deepEqual(measure(sample(36, 2), down).history, down.history);
  const up = measure(sample(37, 3), down);
  const recovered = measure(sample(38, 3), up);
  assert.deepEqual(recovered.history.ge0.slice(-3), [
    [null, null],
    [null, null],
    [1, 2],
  ]);
  assert.deepEqual(measure(sample(1), recovered).history.ge0, []);
});
