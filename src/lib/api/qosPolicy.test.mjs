import assert from "node:assert/strict";
import { test } from "node:test";

import {
  hasLowUplinkRate,
  qosDirections,
  qosTestBody,
  samePolicy,
} from "./qosPolicy.ts";

const row = (name, ingress = "", egress = "") => ({
  name,
  ingress,
  egress,
  priority: 0,
});

test("check requested uplink rates before hardware rounding", () => {
  assert.equal(hasLowUplinkRate([row("node1", "0.008")]), false);
  assert.equal(hasLowUplinkRate([row("ge0", "")]), false);
  assert.equal(hasLowUplinkRate([row("ge0", "10")]), false);
  for (const port of ["ge0", "ge1"]) {
    assert.equal(hasLowUplinkRate([row(port, "0", "10")]), false);
    assert.equal(hasLowUplinkRate([row(port, "9.999")]), true);
    assert.equal(hasLowUplinkRate([row(port, "", "0.008")]), true);
  }
});

test("the explicit API override is sent only after acknowledgement", () => {
  const rows = [row("ge0", "8", "")];
  const expected = [{ name: "ge0", ingress: 0, egress: 0, priority: 0 }];
  assert.equal(
    "allow_low_uplink_rates" in qosTestBody(rows, expected, false),
    false
  );
  assert.deepEqual(qosTestBody(rows, expected, true), {
    action: "test",
    expected_ports: expected,
    ports: [{ name: "ge0", ingress: 8000, egress: 0, priority: 0 }],
    allow_low_uplink_rates: true,
  });
});

test("a GE upload reaches a node download, and vice versa, without a second swap", () => {
  const upload = qosDirections.find(
    (d) => d.label === "metrics.uploadLimit"
  ).field;
  const download = qosDirections.find(
    (d) => d.label === "metrics.downloadLimit"
  ).field;
  const rows = ["node1", "node2", "node3", "node4", "ge0", "ge1"].map((name) =>
    row(name)
  );
  const original = rows.map(({ name }) => ({
    name,
    ingress: 0,
    egress: 0,
    priority: 0,
  }));
  for (const port of rows) {
    const node = port.name.startsWith("node");
    port[node ? download : upload] = "250";
    port[node ? upload : download] = "80";
  }
  const body = qosTestBody(rows, original, false);
  assert.deepEqual(
    body.ports.map((p) => [p.ingress, p.egress]),
    [
      [80000, 250000],
      [80000, 250000],
      [80000, 250000],
      [80000, 250000],
      [250000, 80000],
      [250000, 80000],
    ]
  );
  assert.deepEqual(body.expected_ports, original);
});

test("the original snapshot includes every port, direction and priority", () => {
  const original = ["node1", "node2", "node3", "node4", "ge0", "ge1"].map(
    (name) => ({ name, ingress: 0, egress: 0, priority: 0 })
  );
  assert.equal(samePolicy(original, structuredClone(original)), true);
  for (const key of ["ingress", "egress", "priority"]) {
    const latest = structuredClone(original);
    latest[5][key] = 1;
    assert.equal(samePolicy(original, latest), false);
  }
  assert.equal(samePolicy(original, original.slice(1)), false);
});
