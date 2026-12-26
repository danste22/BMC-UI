/**
 * The demo: this interface, answering from fixtures instead of a board.
 *
 * Nothing in the hooks or components changes. axios lets an instance carry
 * its own transport -- the `adapter` -- and `useAxiosWithAuth` creates its
 * instances from `axios.defaults`, so installing an adapter on the defaults
 * before the first render puts every request through here. The 401
 * interceptor, the query keys, the polling intervals: all untouched, all
 * exercised.
 *
 * The fixtures were captured, not written (scripts/capture-fixtures.sh),
 * and `captured.json` says from which firmware and when. A demo that
 * invents its numbers would be the first thing on the site that was not
 * measured on the board.
 *
 * Only ever imported when `VITE_DEMO=1` (see app.tsx), so the fixtures are
 * not in the bundle a board serves.
 */

import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import axios from "axios";

import type { AddressDocument, AddressState } from "@/lib/api/get";
import type { SshKey } from "@/lib/api/sshKeys";

import { DemoAddress, verdictFor } from "./address";
import { DEMO_FLEET, demoFleetAccess } from "./fleet";

const fixtures = import.meta.glob("./fixtures/*.json", {
  eager: true,
  import: "default",
});
const metricsText =
  import.meta.glob("./fixtures/metrics.txt", {
    eager: true,
    query: "?raw",
    import: "default",
  })["./fixtures/metrics.txt"] ?? "";

function fixture(name: string): unknown {
  return fixtures[`./fixtures/${name}.json`];
}

// A little latency, so loading states render the way they do on a board.
// Zero would make every skeleton flash and vanish, which is not what the
// interface looks like.
const DELAY_MS = 120;

const REFUSED =
  "This is a demo. It reads from a captured board and cannot change anything.";

function reply(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
  contentType = "application/json"
): Promise<AxiosResponse> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const response: AxiosResponse = {
        data,
        status,
        statusText: status === 200 ? "OK" : "Error",
        headers: { "content-type": contentType },
        config,
        request: {},
      };
      // axios treats non-2xx as errors on the caller's side; mirror that so
      // the interceptor and every hook see what they would from a board.
      if (status >= 200 && status < 300) resolve(response);
      else
        reject(
          Object.assign(
            new axios.AxiosError(
              `demo: ${status}`,
              String(status),
              config,
              {},
              response
            ),
            { response }
          )
        );
    }, DELAY_MS);
  });
}

function legacyResult(result: unknown) {
  return { response: [{ result }] };
}

/**
 * The one write the demo answers rather than refuses, and why: the address
 * feature IS a sequence -- apply, a window, a confirmation that must arrive
 * over the new address, a revert when it does not -- and a fixture can only
 * show one frozen frame of it. `./address.ts` says what this is and, more
 * importantly, what it is not.
 */
/** A request body, typed once. `JSON.parse` answers `any`, and exactly one
 * place in this file is allowed to say what it is. */
function sent<T>(config: InternalAxiosRequestConfig): T | null {
  if (typeof config.data !== "string") return null;
  return JSON.parse(config.data) as T;
}

let address: DemoAddress | null = null;

/**
 * Which board layout the demo's address card shows. The captured board has
 * its `br0` bridge; `?layout=split` is a hand-split board with `br-wan` and
 * `br-lan` and no `br0` (the page is read-only there), and
 * `?layout=handwritten` is `br0` with an interfaces file written by hand (an
 * apply asks before replacing it). Both are written fixtures, not captures,
 * and use documentation addresses.
 */
function addressFixtureName(): string {
  const layout = new URLSearchParams(window.location.search).get("layout");
  if (layout === "split") return "address_split";
  if (layout === "handwritten") return "address_hand_written";
  return "address";
}

/**
 * Which settings-storage state the demo shows. The default is a healthy
 * board, which shows no banner. `?storage=broken` is a settings volume that
 * would not mount (the factory-defaults banner, with a repair), and
 * `?storage=keyhold` is a board powered on with KEY1 held (the safemode
 * banner). Both are written fixtures, not captures; the UBIFS lines are the
 * shape the kernel prints, with nothing from a real board in them.
 */
function storageFixtureName(): string {
  const storage = new URLSearchParams(window.location.search).get("storage");
  if (storage === "broken") return "storage_broken";
  if (storage === "keyhold") return "storage_keyhold";
  return "storage";
}

/**
 * Log export is off and not set up, so that the demo offers the form.
 * `?otlp=on` shows a board that exports, with a stored CA and header. Both are
 * written fixtures, not captures, with example names only.
 */
function otlpFixtureName(): string {
  const otlp = new URLSearchParams(window.location.search).get("otlp");
  return otlp === "on" ? "otlp_on" : "otlp";
}

/**
 * The captured board is a v2.5, whose nodes keep their power through a BMC
 * reboot. `?board=v2.4` reports a v2.4 revision instead, to show the reboot
 * dialogs that warn a node may lose power, and `?board=unknown` an empty one,
 * as a board whose EEPROM holds none. A written change to one field of a
 * capture, not a capture.
 */
function aboutFixture(): unknown {
  const captured = fixture("about");
  const board = new URLSearchParams(window.location.search).get("board");
  if (board !== "v2.4" && board !== "unknown") return captured;
  const copy = structuredClone(captured) as {
    response?: { result?: { board_revision?: string } }[];
  };
  const result = copy.response?.[0]?.result;
  if (result) result.board_revision = board === "v2.4" ? "v2.4.1" : "";
  return copy;
}

/**
 * The captured nodes have no names. `?names=demo` gives them made-up ones,
 * one of them long, to show where the interface puts a node's own name.
 */
const DEMO_NODE_NAMES = [
  "my-name",
  "build-runner",
  "storage-node-with-a-very-long-name",
  "gpu",
];

function nodeInfoFixture(): unknown {
  const captured = fixture("node_info");
  if (new URLSearchParams(window.location.search).get("names") !== "demo") {
    return captured;
  }
  const copy = structuredClone(captured) as {
    response?: { result?: { name?: string | null }[] }[];
  };
  copy.response?.[0]?.result?.forEach((node, i) => {
    node.name = DEMO_NODE_NAMES[i];
  });
  return copy;
}

/**
 * `?card=none` is a board with no SD card, as bmcd 2.42.2 reports it: the
 * "SD card" entry stays, with the BMC volume's sizes and `mounted: false`.
 * The Info page does not draw it, and the firmware page's upload installs
 * directly instead of parking the image. A written change to the capture, not
 * a capture.
 */
function infoFixture(): unknown {
  const captured = fixture("info");
  if (new URLSearchParams(window.location.search).get("card") !== "none") {
    return captured;
  }
  const copy = structuredClone(captured) as {
    response?: {
      result?: {
        storage?: {
          name?: string;
          total_bytes?: number;
          bytes_free?: number;
          mounted?: boolean;
        }[];
      };
    }[];
  };
  const storage = copy.response?.[0]?.result?.storage;
  const bmc = storage?.find((s) => s.name === "BMC");
  const card = storage?.find((s) => s.name === "SD card");
  if (bmc && card) {
    card.total_bytes = bmc.total_bytes;
    card.bytes_free = bmc.bytes_free;
    card.mounted = false;
  }
  return copy;
}

/**
 * `?firmware=stale` is the firmware page of a board whose catalogue is behind
 * its update check: running v2.44.0, an update badge for v2.46.1, and a list
 * that does not have v2.46.1 in it (and says it is still checking for the
 * first 25 seconds after the page loads). Installing from the badge and the
 * "checking" line can be seen without a board that takes minutes to list its
 * releases. Written from the capture, not a capture; the versions are the
 * ones from the report that prompted it.
 */
const STALE_RUNNING = "v2.44.0";
const STALE_OFFERED = "v2.46.1";
const STALE_CHECKING_MS = 25_000;
const demoLoadedAt = Date.now();

function staleFirmware(): boolean {
  return (
    new URLSearchParams(window.location.search).get("firmware") === "stale"
  );
}

interface Wrapped {
  response?: { result?: Record<string, unknown> }[];
}

function withResult(name: string, edit: (r: Record<string, unknown>) => void) {
  const copy = structuredClone(fixture(name)) as Wrapped;
  const result = copy.response?.[0]?.result;
  if (result) edit(result);
  return copy;
}

function firmwareFixture(name: string): unknown {
  if (!staleFirmware()) return fixture(name);
  if (name === "firmware_slots") {
    return withResult(name, (r) => {
      const running = r.running as { version?: string } | undefined;
      if (running) running.version = STALE_RUNNING;
    });
  }
  if (name === "update_check") {
    return withResult(name, (r) => {
      for (const channel of ["stable", "edge"]) {
        const state = r[channel] as Record<string, unknown> | undefined;
        if (state) {
          state.running = STALE_RUNNING;
          state.target = STALE_OFFERED;
          state.update_available = true;
        }
      }
    });
  }
  if (name === "firmware_available") {
    return withResult(name, (r) => {
      r.running = STALE_RUNNING;
      r.refreshing = Date.now() - demoLoadedAt < STALE_CHECKING_MS;
      const candidate = (version: string, relation: string, trust: string) => ({
        version,
        relation,
        trust,
      });
      const keep: Record<string, ReturnType<typeof candidate>[]> = {
        fork: [candidate(STALE_RUNNING, "current", "verified")],
        turingpi: [candidate("v2.1.0", "older", "verified")],
        "turingpi-http": [candidate("v2.0.5", "older", "tls")],
        local: [],
      };
      for (const source of r.sources as {
        id: string;
        error?: string | null;
        candidates: unknown[];
      }[]) {
        source.candidates = keep[source.id] ?? [];
        source.error = null;
      }
    });
  }
  return fixture(name);
}

function demoAddress(): DemoAddress | null {
  if (address) return address;
  const captured = fixture(addressFixtureName()) as AddressState | undefined;
  if (!captured) return null;
  address = new DemoAddress(captured);
  return address;
}

export const demoAdapter: AxiosAdapter = (config) => {
  const method = (config.method ?? "get").toLowerCase();
  const url = config.url ?? "";
  const params = (config.params ?? {}) as Record<
    string,
    string | number | undefined
  >;

  if (import.meta.env.VITE_APP === "fleet") {
    const answer = demoFleetAccess(config, {
      access: fixture("access"),
      keys: (fixture("ssh_keys") as { keys: SshKey[] }).keys,
    });
    if (answer) return reply(config, answer.status, answer.data);
  }

  if (url.endsWith("/bmc/authenticate")) {
    return reply(config, 200, {
      id: "demo",
      name: "User Session",
      username: "root",
    });
  }

  if (url.endsWith("/bmc/logout")) {
    // As bmcd with the logout route answers: revoked, nothing to say.
    return reply(config, 204, "");
  }

  if (url.endsWith("/bmc/serial/status")) {
    return reply(config, 200, fixture("serial_status") ?? []);
  }

  if (url === "/bmc" || url.endsWith("/bmc")) {
    const opt = String(params.opt ?? "");
    const type = String(params.type ?? "");
    if (opt === "get") {
      const name = type === "uart" ? `uart_${params.node ?? 0}` : type;
      const data =
        name === "about"
          ? aboutFixture()
          : name === "info"
            ? infoFixture()
            : name === "node_info"
              ? nodeInfoFixture()
              : firmwareFixture(name);
      if (data !== undefined) return reply(config, 200, data);
      // An honest miss, in the legacy envelope, so the page says what it lacks
      // rather than rendering a skeleton forever.
      return reply(
        config,
        200,
        legacyResult(`not captured for this demo: ${type}`)
      );
    }
    if (opt === "set" && type === "node_info") {
      // The Nodes tab's Save reads no body on success, so a refusal inside a
      // 200 would pass for a saved form. A 403 reaches its error toast.
      return reply(config, 403, legacyResult(REFUSED));
    }
    if (opt === "set") {
      // The legacy form puts a refusal's message inside a 200, and every
      // mutation hook surfaces `result` as a toast. Say what happened.
      return reply(config, 200, legacyResult(REFUSED));
    }
  }

  if (url.endsWith("/bmc/backup") || url.includes("/bmc/upload/")) {
    return reply(
      config,
      403,
      {
        type: "about:blank",
        title: "This is a demo",
        status: 403,
        detail: REFUSED,
      },
      "application/problem+json"
    );
  }

  // Path-style reads, bmcd 2.36 and 2.37: the switch document, its presets,
  // the certificate the board serves, and who may reach it. Fixtures like any
  // other; a miss falls through to the 404 below, which is what an older
  // daemon answers and what the cards hide themselves on.
  const reads: Record<string, string> = {
    "/bmc/network/switch": "switch",
    "/bmc/network/switch/presets": "switch_presets",
    "/bmc/network/switch/metrics": "switch_metrics",
    "/bmc/network/switch/macs": "switch_macs",
    "/bmc/network/switch/qos": "switch_qos",
    "/bmc/tls/certificate": "tls_certificate",
    // Off, so that the demo offers the form.
    "/bmc/tls/acme": "tls_acme",
    // Written, not captured; see `otlpFixtureName`.
    "/bmc/otlp": otlpFixtureName(),
    "/bmc/access": "access",
    // Written, not captured: a real board's keys name its owners.
    "/bmc/access/ssh-keys": "ssh_keys",
    // Written, not captured: no released daemon serves this yet. Defaults
    // match the collector API: off, port 514, UDP.
    "/bmc/syslog": "syslog",
    "/bmc/network/address/limits": "address_limits",
    "/bmc/network/address": "address",
  };
  if (method === "get") {
    // The address is the one read that is not a constant: it carries the
    // pending change and its deadline, and the card polls it to notice the
    // board reverting on its own.
    if (url.endsWith("/bmc/network/address")) {
      const state = demoAddress();
      if (state) return reply(config, 200, state.view());
    }
    if (url.endsWith("/bmc/storage")) {
      return reply(config, 200, fixture(storageFixtureName()));
    }
    for (const [suffix, name] of Object.entries(reads)) {
      if (url.endsWith(suffix)) {
        const data = fixture(name);
        if (data !== undefined) return reply(config, 200, data);
      }
    }
  } else if (url.endsWith("/bmc/network/address/validate")) {
    // The judgement is the board's, and in the demo the board is us. The
    // words are the daemon's own (see ./address.ts).
    const document = sent<AddressDocument>(config);
    if (!document) return reply(config, 400, { detail: "no document" });
    return reply(config, 200, verdictFor(document));
  } else if (method === "put" && url.endsWith("/bmc/network/address")) {
    const state = demoAddress();
    const body = sent<
      AddressDocument & { window_s?: number; replace_hand_written?: boolean }
    >(config);
    if (!state || !body) return reply(config, 400, { detail: "no document" });
    const { window_s, replace_hand_written, ...document } = body;
    // The daemon's two 409s, in its envelope: no bridge to manage, and a
    // file written by hand that nobody agreed to replace.
    const refusal = state.refusal(replace_hand_written === true);
    if (refusal) {
      return reply(config, 409, legacyResult(refusal));
    }
    const verdict = verdictFor(document);
    if (verdict.refusal) {
      return reply(
        config,
        400,
        {
          type: "about:blank",
          title: "The board refused this address",
          status: 400,
          detail: verdict.refusal.reason,
        },
        "application/problem+json"
      );
    }
    // 202, as the daemon answers: applied, and waiting to be proved right.
    return reply(config, 202, state.apply(document, window_s ?? 30));
  } else if (url.endsWith("/bmc/network/address/confirm")) {
    const state = demoAddress();
    const token = sent<{ token?: string }>(config)?.token;
    if (!state || !token) return reply(config, 400, { detail: "no token" });
    const result = state.confirm(token);
    if ("error" in result) {
      return reply(
        config,
        409,
        {
          type: "about:blank",
          title: "Nothing to confirm",
          status: 409,
          detail: result.error,
        },
        "application/problem+json"
      );
    }
    return reply(config, 200, result);
  } else if (url.endsWith("/bmc/network/address/revert")) {
    const state = demoAddress();
    if (!state) return reply(config, 400, { detail: "no address" });
    return reply(config, 200, state.revert());
  } else if (url.endsWith("/bmc/storage/repair")) {
    // The one repair the demo accepts is the one it offers: it answers 202
    // and the banner says it is rebooting. Nothing reboots (the connection
    // wait is switched off in the demo), so the banner stays that way until
    // the page is reloaded.
    if (storageFixtureName() === "storage_broken") {
      return reply(config, 202, { rebooting: true });
    }
    return reply(
      config,
      409,
      legacyResult("the settings storage is mounted; nothing to repair")
    );
  } else if (url.includes("/bmc/")) {
    // Every write on a path-style endpoint -- a switch document, a
    // certificate, a password, the client CA -- and the validate call, which
    // is a judgement only the daemon can make: refused, and said so.
    return reply(
      config,
      403,
      {
        type: "about:blank",
        title: "This is a demo",
        status: 403,
        detail: REFUSED,
      },
      "application/problem+json"
    );
  }

  if (url.endsWith("/metrics")) {
    return reply(config, 200, metricsText, "text/plain");
  }

  return reply(
    config,
    404,
    {
      type: "about:blank",
      title: "Not in the demo",
      status: 404,
      detail: `${method.toUpperCase()} ${url} is not captured.`,
    },
    "application/problem+json"
  );
};

/**
 * Install before the first render. Also seeds a session, because the demo is
 * the interface behind the login, not the login form.
 */
/**
 * The console's scrollback replay reads the uart ring buffer with `fetch`,
 * not through axios, so an adapter alone leaves that one request going to a
 * board that is not there. Same fixtures, second transport.
 */
function installFetch(): void {
  const real = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const u = new URL(
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url,
      location.href
    );
    // The fleet's demo has no chart to write its list of boards.
    if (
      import.meta.env.VITE_APP === "fleet" &&
      u.pathname.endsWith("/config.json")
    ) {
      return Response.json(DEMO_FLEET);
    }
    if (!u.pathname.includes("/api/bmc")) return real(input, init);
    const params: Record<string, string> = {};
    u.searchParams.forEach((v, k) => {
      params[k] = v;
    });
    const method = (
      init?.method ?? (input instanceof Request ? input.method : "GET")
    ).toLowerCase();
    // Reuse the adapter by handing it an axios-shaped request; its reply is
    // an axios-shaped response, which we turn back into a Response.
    const path = u.pathname.replace(/^.*\/api/, "");
    try {
      const r = await demoAdapter({
        url: path,
        method,
        params,
        headers: {},
      } as InternalAxiosRequestConfig);
      const body = typeof r.data === "string" ? r.data : JSON.stringify(r.data);
      return new Response(body, {
        status: r.status,
        headers: { "Content-Type": r.headers["content-type"] as string },
      });
    } catch (e) {
      const r = (e as { response?: AxiosResponse }).response;
      if (!r) throw e;
      return new Response(JSON.stringify(r.data), {
        status: r.status,
        headers: { "Content-Type": r.headers["content-type"] as string },
      });
    }
  };
}

export function installDemo(): void {
  axios.defaults.adapter = demoAdapter;
  installFetch();
  try {
    // 64 hex characters: the shape the daemon issues, and the shape the console
    // will accept into a WebSocket subprotocol name.
    localStorage.setItem("token", "0123456789abcdef".repeat(4));
    localStorage.setItem("username", "root");
  } catch {
    // storage blocked: the login page will show, and the adapter still answers it.
  }
}
