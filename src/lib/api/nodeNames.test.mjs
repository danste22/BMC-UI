import assert from "node:assert/strict";
import { test } from "node:test";

import { portNodeName, withNodeName } from "../nodeNames.ts";

const info = [
  { name: "my-name" },
  { name: "Node 2" },
  { name: "  " },
  { name: "Knoten 4" },
];
const placeholder = (nodeId) => `Knoten ${nodeId}`;

test("a node port carries the node's own name", () => {
  assert.equal(portNodeName(info, "node1", placeholder), "my-name");
});

test("a default, an empty and a missing name are no name", () => {
  for (const port of ["node2", "node3", "node4"]) {
    assert.equal(portNodeName(info, port, placeholder), null, port);
  }
  assert.equal(portNodeName(undefined, "node1", placeholder), null);
});

test("a port that is no node has no node's name", () => {
  for (const port of ["ge0", "ge1", "bmc", "bond0", "node5", "node10", ""]) {
    assert.equal(portNodeName(info, port, placeholder), null, port);
  }
});

test("as one string, the name follows the port", () => {
  assert.equal(withNodeName("Node 1", "my-name"), "Node 1 · my-name");
  assert.equal(withNodeName("GE0", null), "GE0");
});
