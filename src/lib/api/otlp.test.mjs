import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  headerInPlainText,
  holdsRequest,
  keepsCaForAnotherHost,
  otlpRequest,
  otlpState,
  otlpTest,
  sameSettings,
  willDropHeaders,
} from "./otlp.ts";

const CA = "-----BEGIN CERTIFICATE-----\nabc\n-----END CERTIFICATE-----\n";
const URL_A = "https://logs.example.com/v1/logs";

const OFF = {
  enabled: false,
  endpoint: null,
  ca_certificate: null,
  header_names: [],
  include_kernel: true,
  status: {
    queued: 0,
    sent: 0,
    dropped: 0,
    last_success: null,
    last_error: null,
  },
};

const STORED = {
  ...OFF,
  enabled: true,
  endpoint: URL_A,
  ca_certificate: CA,
  header_names: ["authorization"],
};

const FORM = {
  enabled: true,
  endpoint: ` ${URL_A} `,
  caText: "",
  caRemoved: false,
  headerChoice: "keep",
  headers: [{ name: "", value: "" }],
  includeKernel: true,
};

const send = (form, stored = OFF) => otlpRequest({ ...FORM, ...form }, stored);

test("an older daemon's page is not a state", () => {
  assert.equal(otlpState("<!doctype html><html></html>"), null);
  assert.equal(otlpState(null), null);
  assert.equal(otlpState({ response: [{ result: "no" }] }), null);
  assert.deepEqual(otlpState(OFF), OFF);
  assert.equal(otlpTest("<html>"), null);
  assert.deepEqual(otlpTest({ ok: true, status: 200, error: null }), {
    ok: true,
    status: 200,
    error: null,
  });
});

test("a new set-up sends the address, the CA and the headers", () => {
  assert.deepEqual(
    send({
      caText: `  ${CA}`,
      headers: [
        { name: " Authorization ", value: "Bearer s3cret" },
        { name: "", value: "" },
      ],
      includeKernel: false,
    }),
    {
      request: {
        enabled: true,
        endpoint: URL_A,
        ca_certificate: CA,
        headers: { Authorization: "Bearer s3cret" },
        include_kernel: false,
      },
    }
  );
  // Nothing typed: nothing said about the CA or the headers.
  assert.deepEqual(send({}), {
    request: { enabled: true, endpoint: URL_A, include_kernel: true },
  });
});

test("what is stored is kept, replaced or removed", () => {
  const kept = send({}, STORED).request;
  assert.equal("headers" in kept, false);
  assert.equal("ca_certificate" in kept, false);
  // Boxes that are no longer shown are not read.
  assert.equal(
    "headers" in
      send({ headers: [{ name: "x", value: "s3cret" }] }, STORED).request,
    false
  );
  assert.deepEqual(
    send({ headerChoice: "remove" }, STORED).request.headers,
    {}
  );
  assert.deepEqual(
    send(
      { headerChoice: "replace", headers: [{ name: "x-key", value: "v" }] },
      STORED
    ).request.headers,
    { "x-key": "v" }
  );
  assert.equal(send({ caRemoved: true }, STORED).request.ca_certificate, null);
});

test("off may have no address; on may not", () => {
  assert.equal(send({ endpoint: "" }).problem, "url");
  assert.deepEqual(send({ enabled: false, endpoint: "" }).request, {
    enabled: false,
    endpoint: "",
    include_kernel: true,
  });
});

test("what is better not sent is not sent", () => {
  for (const endpoint of ["collector:4318", "ftp://example.com/", "nonsense"]) {
    assert.equal(send({ endpoint }).problem, "url", endpoint);
  }
  assert.equal(
    send({ endpoint: "https://a:s3cret@example.com/" }).problem,
    "userInfo"
  );
  assert.equal(
    send({ caText: "-----BEGIN PRIVATE KEY-----" }).problem,
    "privateKey"
  );
  const rows = (headers) => send({ headers });
  assert.deepEqual(rows([{ name: "x", value: "" }]), {
    problem: "headerHalf",
    row: 0,
  });
  assert.equal(rows([{ name: "", value: "s3cret" }]).problem, "headerHalf");
  assert.equal(rows([{ name: "a b", value: "v" }]).problem, "headerName");
  assert.deepEqual(
    rows([
      { name: "X-Key", value: "1" },
      { name: "x-key", value: "2" },
    ]),
    { problem: "headerTwice", row: 1 }
  );
  // "Replace" with nothing to replace them with is not a removal.
  assert.equal(send({ headerChoice: "replace" }, STORED).problem, "headerHalf");
});

test("no refusal repeats what was typed", () => {
  const refused = [
    send({ endpoint: "https://a:s3cret@example.com/" }),
    send({ headers: [{ name: "a s3cret", value: "s3cret" }] }),
    send({ headers: [{ name: "", value: "s3cret" }] }),
  ];
  for (const made of refused) {
    assert.ok(made.problem);
    assert.equal(JSON.stringify(made).includes("s3cret"), false);
  }
});

test("another scheme, host, port or CA drops the stored headers", () => {
  const drops = (form) => willDropHeaders({ ...FORM, ...form }, STORED);
  assert.equal(drops({}), false);
  // Another path, or the default port written out, is the same server.
  assert.equal(drops({ endpoint: "https://logs.example.com:443/x" }), false);
  assert.equal(drops({ endpoint: "http://logs.example.com/v1/logs" }), true);
  assert.equal(drops({ endpoint: "https://other.example.com/v1/logs" }), true);
  assert.equal(drops({ endpoint: "https://logs.example.com:4318/" }), true);
  assert.equal(drops({ endpoint: "" }), true);
  assert.equal(drops({ caRemoved: true }), true);
  assert.equal(drops({ caRemoved: true, caText: "other" }), true);
  // The same certificate again is the same CA.
  assert.equal(drops({ caRemoved: true, caText: CA }), false);
  assert.equal(
    drops({ endpoint: "http://a.example/", headerChoice: "replace" }),
    false
  );
  assert.equal(willDropHeaders({ ...FORM, endpoint: "" }, OFF), false);
});

test("a header over http:// is warned about", () => {
  const plain = (form, stored = OFF) =>
    headerInPlainText({ ...FORM, headerNames: [""], ...form }, stored);
  const http = "http://logs.example.com/v1/logs";
  assert.equal(plain({ endpoint: http }), false);
  assert.equal(plain({ endpoint: http, headerNames: ["x"] }), true);
  assert.equal(plain({ headerNames: ["x"] }), false);
  const stored = { ...STORED, endpoint: http };
  assert.equal(plain({ endpoint: http }, stored), true);
  assert.equal(
    plain({ endpoint: http, headerChoice: "remove" }, stored),
    false
  );
  // Kept headers that will be dropped are not sent at all.
  assert.equal(plain({ endpoint: "http://other.example.com/" }, stored), false);
});

test("a change of settings is seen, the counters are not one", () => {
  const moved = { ...STORED, status: { ...STORED.status, sent: 9, queued: 2 } };
  assert.equal(sameSettings(STORED, moved), true);
  for (const change of [
    { enabled: false },
    { endpoint: "https://other.example.com/v1/logs" },
    { ca_certificate: null },
    { header_names: [] },
    { include_kernel: false },
  ]) {
    assert.equal(sameSettings(STORED, { ...STORED, ...change }), false);
  }
});

test("a save that got no answer and applied is not somebody else's", () => {
  const sent = {
    enabled: true,
    endpoint: URL_A,
    headers: { Authorization: "" },
    include_kernel: true,
  };
  assert.equal(holdsRequest(STORED, sent), true);
  assert.equal(holdsRequest({ ...STORED, include_kernel: false }, sent), false);
  assert.equal(holdsRequest({ ...STORED, header_names: ["x"] }, sent), false);
  assert.equal(holdsRequest(STORED, { ...sent, ca_certificate: null }), false);
});

test("a CA that stays for another host is pointed out", () => {
  const kept = (endpoint, form = {}, stored = STORED) =>
    keepsCaForAnotherHost(
      { endpoint, caText: "", caRemoved: false, ...form },
      stored
    );
  const other = "https://other.example.com/v1/logs";
  assert.equal(kept(other), true);
  assert.equal(kept("https://logs.example.com:4318/x"), false);
  // Over http no certificate is looked at, and half an address has no host.
  assert.equal(kept("http://other.example.com/v1/logs"), false);
  assert.equal(kept("other"), false);
  assert.equal(kept(other, { caRemoved: true }), false);
  assert.equal(kept(other, {}, { ...STORED, ca_certificate: null }), false);
});

// Header values are secrets. The source is read, because a test of the page
// would need a browser: no value may reach React's state, storage or a log.
test("no header value is stored or logged by the page", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const sheet = read("../../components/OtlpSheet.tsx");
  const card = read("../../components/OtlpCard.tsx");
  for (const source of [sheet, card, read("./otlp.ts")]) {
    assert.doesNotMatch(source, /console\.|localStorage|sessionStorage/);
  }
  // A value box is uncontrolled: it has no `value` to be written into.
  const [props] = sheet.match(/<Input\s+ref=\{[\s\S]*?\/>/);
  assert.match(props, /type="password"/);
  assert.doesNotMatch(props, /\s(value|defaultValue)=/);
  // The request that held the values is forgotten.
  assert.match(sheet, /save\.reset\(\);\n\s+onOpenChange\(false\)/);
  assert.match(
    read("./set.ts"),
    /useSetOtlpMutation\(\)[\s\S]{0,400}gcTime: 0/
  );
});

test("the demo fixtures are states, without a header value", () => {
  for (const name of ["otlp", "otlp_on"]) {
    const fixture = JSON.parse(
      readFileSync(
        new URL(`../../demo/fixtures/${name}.json`, import.meta.url),
        "utf8"
      )
    );
    assert.ok(otlpState(fixture), name);
    assert.equal("headers" in fixture, false);
  }
});
