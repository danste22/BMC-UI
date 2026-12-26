import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isSyslogHost,
  parseSyslogPort,
  syslogBody,
  syslogChanged,
  syslogProblem,
  syslogSettings,
} from "./syslog.ts";

const SAVED = {
  enable: false,
  host: "",
  port: 514,
  protocol: "udp",
};

test("an older daemon's page is not collector settings", () => {
  assert.equal(syslogSettings("<!doctype html><html></html>"), null);
  assert.equal(syslogSettings(null), null);
  assert.equal(syslogSettings({ response: [{ result: "no" }] }), null);
  assert.equal(syslogSettings({ enable: true, host: "logs.example" }), null);
});

test("the four fields the daemon sends are the settings", () => {
  const document = {
    enable: true,
    host: "logs.example",
    port: 514,
    protocol: "tcp",
  };
  assert.deepEqual(syslogSettings(document), document);
});

test("a hostname, an IPv4 address and [IPv6] are hosts", () => {
  assert.equal(isSyslogHost("logs.example"), true);
  assert.equal(isSyslogHost("collector"), true);
  assert.equal(isSyslogHost("203.0.113.10"), true);
  assert.equal(isSyslogHost("[2001:db8::1]"), true);
  assert.equal(isSyslogHost("[::1]"), true);
});

test("anything else is not a host", () => {
  for (const host of [
    "",
    "logs example",
    "logs.example/path",
    "2001:db8::1",
    "[not-an-address]",
    "999.0.0.1",
    "-bad.example",
    "bad-.example",
  ]) {
    assert.equal(isSyslogHost(host), false, host);
  }
});

test("a port is an integer from 1 to 65535", () => {
  assert.equal(parseSyslogPort("514"), 514);
  assert.equal(parseSyslogPort(" 6514 "), 6514);
  assert.equal(parseSyslogPort("0"), null);
  assert.equal(parseSyslogPort("65536"), null);
  assert.equal(parseSyslogPort("51.4"), null);
  assert.equal(parseSyslogPort(""), null);
});

test("forwarding on needs a host; disable keeps the last values", () => {
  assert.equal(
    syslogProblem({
      enable: true,
      host: "",
      port: "514",
      protocol: "udp",
    }),
    "host"
  );
  assert.equal(
    syslogProblem({
      enable: false,
      host: "",
      port: "514",
      protocol: "udp",
    }),
    null
  );
  assert.equal(
    syslogProblem({
      enable: true,
      host: "logs.example",
      port: "no",
      protocol: "udp",
    }),
    "port"
  );
  assert.equal(
    syslogProblem({
      enable: true,
      host: "logs.example",
      port: "514",
      protocol: "tls",
    }),
    "protocol"
  );
});

test("the PUT body trims the host and keeps the last values on disable", () => {
  assert.deepEqual(
    syslogBody({
      enable: false,
      host: " logs.example ",
      port: "6514",
      protocol: "tcp",
    }),
    {
      enable: false,
      host: "logs.example",
      port: 6514,
      protocol: "tcp",
    }
  );
});

test("a draft that matches the board is not a change", () => {
  assert.equal(
    syslogChanged(SAVED, {
      enable: false,
      host: "",
      port: "514",
      protocol: "udp",
    }),
    false
  );
  assert.equal(
    syslogChanged(SAVED, {
      enable: true,
      host: "logs.example",
      port: "514",
      protocol: "udp",
    }),
    true
  );
});
