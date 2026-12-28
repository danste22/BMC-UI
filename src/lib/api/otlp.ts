/**
 * Log export over OTLP/HTTP, kept free of React so `npm test` can run it.
 *
 * The types are written here and not generated: the pinned API document does
 * not name these operations yet.
 *
 * Header values are secrets. The board never returns them, and nothing here
 * keeps one: they pass from the form into the request and no further.
 *
 * The daemon alone decides what a valid setting is. The checks here only catch
 * what is better not sent at all.
 */

export const OTLP_PATH = "/bmc/otlp";

/** As many headers as the daemon takes. */
export const OTLP_MAX_HEADERS = 8;

/** While records are exported, the counters move. */
export const OTLP_POLL_MS = 5_000;

/** While off, only the settings can move: another client may change them. */
export const OTLP_IDLE_POLL_MS = 15_000;

export interface OtlpStatus {
  queued: number;
  sent: number;
  dropped: number;
  last_success: string | null;
  last_error: string | null;
}

export interface Otlp {
  enabled: boolean;
  endpoint: string | null;
  ca_certificate: string | null;
  header_names: string[];
  include_kernel: boolean;
  status: OtlpStatus;
}

/**
 * The body of `PUT /bmc/otlp`. A CA left out is kept and `null` removes it.
 * Headers left out are kept, unless the server or the CA changes; `{}` removes
 * them.
 */
export interface OtlpSettings {
  enabled: boolean;
  endpoint: string;
  ca_certificate?: string | null;
  headers?: Record<string, string>;
  include_kernel: boolean;
}

export interface OtlpTest {
  ok: boolean;
  status: number | null;
  error: string | null;
}

/** The state, or null for anything else: an older daemon's page of HTML. */
export function otlpState(data: unknown): Otlp | null {
  if (typeof data !== "object" || data === null) return null;
  const v = data as Record<string, unknown>;
  return typeof v.enabled === "boolean" &&
    Array.isArray(v.header_names) &&
    typeof v.status === "object" &&
    v.status !== null
    ? (data as Otlp)
    : null;
}

export function otlpTest(data: unknown): OtlpTest | null {
  if (typeof data !== "object" || data === null) return null;
  return typeof (data as { ok?: unknown }).ok === "boolean"
    ? (data as OtlpTest)
    : null;
}

export type HeaderChoice = "keep" | "replace" | "remove";

export interface OtlpForm {
  enabled: boolean;
  endpoint: string;
  /** What is in the CA box. */
  caText: string;
  /** The stored CA is to go. */
  caRemoved: boolean;
  /** Only asked when headers are stored. */
  headerChoice: HeaderChoice;
  headers: { name: string; value: string }[];
  includeKernel: boolean;
}

export type OtlpProblem =
  | "url"
  | "userInfo"
  | "privateKey"
  | "headerHalf"
  | "headerName"
  | "headerTwice";

function parsedUrl(text: string): URL | null {
  try {
    return new URL(text.trim());
  } catch {
    return null;
  }
}

/** The `ca_certificate` of the request: undefined keeps what is stored. */
function caToSend(
  form: Pick<OtlpForm, "caText" | "caRemoved">,
  stored: Otlp
): string | null | undefined {
  if (stored.ca_certificate !== null && !form.caRemoved) return undefined;
  const text = form.caText.trim();
  if (text !== "") return `${text}\n`;
  return form.caRemoved ? null : undefined;
}

type ServerFields = Pick<
  OtlpForm,
  "endpoint" | "caText" | "caRemoved" | "headerChoice"
>;

/**
 * The stored headers are for one scheme, host, port and CA. Saved for another
 * without new headers, the board removes them.
 */
export function willDropHeaders(form: ServerFields, stored: Otlp): boolean {
  if (stored.header_names.length === 0 || form.headerChoice !== "keep") {
    return false;
  }
  const server = (url: string) => parsedUrl(url)?.origin ?? null;
  const ca = caToSend(form, stored);
  return (
    server(stored.endpoint ?? "") !== server(form.endpoint) ||
    (ca !== undefined && ca !== stored.ca_certificate)
  );
}

const headerList = (names: string[]) =>
  JSON.stringify(names.map((name) => name.toLowerCase()).sort());

/**
 * Whether the board still has the same settings. The counters are not
 * settings, and a header value cannot be compared: the board never returns it.
 */
export function sameSettings(a: Otlp, b: Otlp): boolean {
  return (
    a.enabled === b.enabled &&
    a.endpoint === b.endpoint &&
    a.ca_certificate === b.ca_certificate &&
    a.include_kernel === b.include_kernel &&
    headerList(a.header_names) === headerList(b.header_names)
  );
}

/**
 * Whether the board has what a request asked for. After a save that got no
 * answer, such a change is this form's own and not somebody else's.
 */
export function holdsRequest(state: Otlp, sent: OtlpSettings): boolean {
  return (
    state.enabled === sent.enabled &&
    (state.endpoint ?? "") === sent.endpoint &&
    state.include_kernel === sent.include_kernel &&
    (sent.ca_certificate === undefined ||
      state.ca_certificate === sent.ca_certificate) &&
    (sent.headers === undefined ||
      headerList(state.header_names) === headerList(Object.keys(sent.headers)))
  );
}

/**
 * A stored CA stays when the address moves to another host, and the board then
 * trusts no other: a server with a certificate from elsewhere is refused.
 */
export function keepsCaForAnotherHost(
  form: Pick<OtlpForm, "endpoint" | "caText" | "caRemoved">,
  stored: Otlp
): boolean {
  if (stored.ca_certificate === null || caToSend(form, stored) !== undefined) {
    return false;
  }
  const url = parsedUrl(form.endpoint);
  const old = parsedUrl(stored.endpoint ?? "");
  return (
    url?.protocol === "https:" && old !== null && old.hostname !== url.hostname
  );
}

/** A header would cross the network where anyone on the way can read it. */
export function headerInPlainText(
  form: ServerFields & { headerNames: string[] },
  stored: Otlp
): boolean {
  if (parsedUrl(form.endpoint)?.protocol !== "http:") return false;
  if (stored.header_names.length > 0 && form.headerChoice === "keep") {
    return !willDropHeaders(form, stored);
  }
  if (form.headerChoice === "remove") return false;
  return form.headerNames.some((name) => name.trim() !== "");
}

/** An HTTP field name. */
const HEADER_NAME = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;

/**
 * The request the form stands for, or why it is not sent. `row` is the header
 * row a header problem is about. No answer repeats anything that was typed.
 */
export function otlpRequest(
  form: OtlpForm,
  stored: Otlp
): { problem: OtlpProblem; row?: number } | { request: OtlpSettings } {
  const endpoint = form.endpoint.trim();
  const url = parsedUrl(endpoint);
  if (endpoint === "") {
    if (form.enabled) return { problem: "url" };
  } else if (
    url === null ||
    (url.protocol !== "http:" && url.protocol !== "https:")
  ) {
    return { problem: "url" };
  } else if (url.username !== "" || url.password !== "") {
    return { problem: "userInfo" };
  }

  if (form.caText.includes("PRIVATE KEY")) return { problem: "privateKey" };

  const hasStored = stored.header_names.length > 0;
  const choice = hasStored ? form.headerChoice : "replace";
  let headers: Record<string, string> | undefined;
  if (choice === "remove") {
    headers = {};
  } else if (choice === "replace") {
    const seen = new Set<string>();
    const made: [string, string][] = [];
    for (const [row, header] of form.headers.entries()) {
      const name = header.name.trim();
      if (name === "" && header.value === "") continue;
      if (name === "" || header.value === "") {
        return { problem: "headerHalf", row };
      }
      if (!HEADER_NAME.test(name)) return { problem: "headerName", row };
      if (seen.has(name.toLowerCase())) return { problem: "headerTwice", row };
      seen.add(name.toLowerCase());
      made.push([name, header.value]);
    }
    // "Replace" with nothing to replace them with is not a removal.
    if (hasStored && made.length === 0) {
      return { problem: "headerHalf", row: 0 };
    }
    if (made.length > 0) {
      if (endpoint === "") return { problem: "url" };
      headers = Object.fromEntries(made);
    }
  }

  const ca = caToSend(form, stored);
  return {
    request: {
      enabled: form.enabled,
      endpoint,
      ...(ca === undefined ? {} : { ca_certificate: ca }),
      ...(headers === undefined ? {} : { headers }),
      include_kernel: form.includeKernel,
    },
  };
}
