import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ACME_BUSY_POLL_MS,
  ACME_IDLE_POLL_MS,
  acmeActivity,
  acmePollMs,
  acmeRequest,
  acmeState,
  parseNames,
} from "./acme.ts";

const OFF = {
  enabled: false,
  directory_url: null,
  ca_bundle: null,
  names: [],
  eab_key_id: null,
  last_success: null,
  last_attempt: null,
  last_error: null,
  next_attempt: null,
  waiting_for_clock: false,
  requested: 0,
  finished: 0,
  running: false,
};

const STORED = {
  ...OFF,
  enabled: true,
  directory_url: "https://ca.example/acme/directory",
  eab_key_id: "key-1",
};

const FORM = {
  directoryUrl: " https://ca.example/acme/directory ",
  caBundle: "-----BEGIN CERTIFICATE-----\nabc\n-----END CERTIFICATE-----",
  names: "",
  eabChoice: "keep",
  keyId: "",
  hmacKey: "",
  replaceInstalled: false,
};

const send = (form, stored = OFF, installed = false) =>
  acmeRequest({ ...FORM, ...form }, stored, installed);

test("an older daemon's page is not a state", () => {
  assert.equal(acmeState("<!doctype html><html></html>"), null);
  assert.equal(acmeState(null), null);
  assert.equal(acmeState({ response: [{ result: "no" }] }), null);
  assert.equal(acmeState(OFF), OFF);
});

test("names are separated by lines, commas or spaces", () => {
  assert.deepEqual(parseNames(" a.lan,b.lan\n 192.0.2.7 \n\n"), [
    "a.lan",
    "b.lan",
    "192.0.2.7",
  ]);
  assert.deepEqual(parseNames(" \n"), []);
});

test("without a key nothing is said about one", () => {
  const { request } = send({});
  assert.equal("eab" in request, false);
  assert.equal(request.directory_url, "https://ca.example/acme/directory");
  assert.deepEqual(request.names, []);
  assert.equal(request.replace_installed, false);
});

test("a new key is sent whole or not at all", () => {
  assert.deepEqual(send({ keyId: "k", hmacKey: "aGVsbG8" }).request.eab, {
    key_id: "k",
    hmac_key: "aGVsbG8",
  });
  assert.equal(send({ keyId: "k" }).problem, "eabHalf");
  assert.equal(send({ hmacKey: "aGVsbG8" }).problem, "eabHalf");
});

test("a stored key is kept, replaced or removed", () => {
  assert.equal("eab" in send({}, STORED).request, false);
  assert.equal(send({ eabChoice: "remove" }, STORED).request.eab, null);
  assert.equal(send({ eabChoice: "replace" }, STORED).problem, "eabHalf");
  assert.deepEqual(
    send({ eabChoice: "replace", keyId: "k2", hmacKey: "eA" }, STORED).request
      .eab,
    { key_id: "k2", hmac_key: "eA" }
  );
});

test("a stored key does not follow to another CA without a word", () => {
  const moved = { directoryUrl: "https://other.example/directory" };
  assert.equal(send(moved, STORED).problem, "eabMoved");
  assert.equal(
    send({ ...moved, eabChoice: "remove" }, STORED).request.eab,
    null
  );
  const spelled = { directoryUrl: "https://CA.example:443/acme/directory" };
  assert.ok(send(spelled, STORED).request);
});

test("an uploaded certificate is replaced only after a yes", () => {
  assert.equal(send({}, OFF, true).problem, "replace");
  assert.equal(
    send({ replaceInstalled: true }, OFF, true).request.replace_installed,
    true
  );
  // A tick from before the certificate went away means nothing.
  assert.equal(
    send({ replaceInstalled: true }, OFF, false).request.replace_installed,
    false
  );
});

test("nothing empty and no private key leaves the page", () => {
  assert.equal(send({ directoryUrl: " " }).problem, "url");
  assert.equal(send({ caBundle: "" }).problem, "ca");
  assert.equal(
    send({ caBundle: "-----BEGIN PRIVATE KEY-----" }).problem,
    "privateKey"
  );
});

test("the state is read often only while something may happen", () => {
  const planned = { ...STORED, next_attempt: "2027-01-01T00:00:00Z" };
  assert.equal(acmePollMs(null), false);
  assert.equal(acmePollMs(OFF), false);
  assert.equal(acmePollMs(planned), ACME_IDLE_POLL_MS);
  assert.equal(acmePollMs({ ...planned, running: true }), ACME_BUSY_POLL_MS);
  assert.equal(acmePollMs({ ...planned, requested: 1 }), ACME_BUSY_POLL_MS);
  assert.equal(acmePollMs(STORED), ACME_BUSY_POLL_MS);
});

test("what the board is doing", () => {
  const planned = { ...STORED, next_attempt: "2027-01-01T00:00:00Z" };
  assert.equal(acmeActivity(planned), "planned");
  // Asked for and not ended: the old plan is still in the answer.
  assert.equal(
    acmeActivity({ ...planned, requested: 3, finished: 2 }),
    "asking"
  );
  assert.equal(acmeActivity({ ...planned, running: true }), "asking");
  assert.equal(
    acmeActivity({ ...planned, requested: 3, finished: 3 }),
    "planned"
  );
  assert.equal(acmeActivity({ ...STORED, last_error: "no" }), "unplanned");
  assert.equal(
    acmeActivity({ ...STORED, requested: 1, waiting_for_clock: true }),
    "clock"
  );
});
