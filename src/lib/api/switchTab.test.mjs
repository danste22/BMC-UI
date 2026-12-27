import assert from "node:assert/strict";
import { test } from "node:test";

import { parseSwitchTab, switchTabs } from "./switchTab.ts";

test("every tab of the page can be named in the address", () => {
  for (const tab of switchTabs) assert.equal(parseSwitchTab(tab), tab);
});

test("anything else is dropped, so an old link opens the first tab", () => {
  for (const value of [undefined, null, "", "QOS", "vlan", 1, ["qos"], {}]) {
    assert.equal(parseSwitchTab(value), undefined);
  }
});
