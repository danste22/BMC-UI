/**
 * Automatic certificates (ACME), kept free of React so `npm test` can run it.
 *
 * The one import is of types, from the daemon's own API document; it is erased.
 *
 * The daemon alone decides what a valid setting is. The checks here only catch
 * what is better not sent at all.
 */

import type { components, operations } from "./schema";

/** The state, as the daemon sends it. */
export type TlsAcme = components["schemas"]["TlsAcme"];

/** What the daemon takes. `eab` left out keeps the stored key, `null` removes it. */
export type AcmeSettings =
  operations["putTlsAcme"]["requestBody"]["content"]["application/json"];

export const ACME_PATH = "/bmc/tls/acme";

/** The state, or null for anything else: an older daemon's page of HTML. */
export function acmeState(data: unknown): TlsAcme | null {
  if (typeof data !== "object" || data === null) return null;
  const v = data as Record<string, unknown>;
  return typeof v.enabled === "boolean" &&
    typeof v.waiting_for_clock === "boolean" &&
    Array.isArray(v.names)
    ? (data as TlsAcme)
    : null;
}

/** One name per line, or separated by commas or spaces. */
export function parseNames(text: string): string[] {
  return text.split(/[\s,;]+/).filter((name) => name !== "");
}

export type EabChoice = "keep" | "replace" | "remove";

export interface AcmeForm {
  directoryUrl: string;
  caBundle: string;
  names: string;
  /** Only asked when a key is stored. */
  eabChoice: EabChoice;
  keyId: string;
  hmacKey: string;
  replaceInstalled: boolean;
}

export type AcmeFormProblem =
  "url" | "ca" | "privateKey" | "eabHalf" | "eabMoved" | "replace";

function sameAddress(a: string, b: string): boolean {
  try {
    return new URL(a).href === new URL(b).href;
  } catch {
    return a === b;
  }
}

/**
 * The request the form stands for, or why it is not sent.
 *
 * `installed` says that the board serves a certificate somebody uploaded: then
 * the person has to say yes to replacing it.
 */
export function acmeRequest(
  form: AcmeForm,
  stored: TlsAcme,
  installed: boolean
): { problem: AcmeFormProblem } | { request: AcmeSettings } {
  const url = form.directoryUrl.trim();
  const ca = form.caBundle.trim();
  if (url === "") return { problem: "url" };
  if (ca.includes("PRIVATE KEY")) return { problem: "privateKey" };
  if (ca === "") return { problem: "ca" };

  const keyId = form.keyId.trim();
  const hmacKey = form.hmacKey.trim();
  const hasStored = stored.eab_key_id !== null;
  const choice = hasStored ? form.eabChoice : "replace";

  let eab: AcmeSettings["eab"];
  if (choice === "remove") {
    eab = null;
  } else if (choice === "replace") {
    const half = (keyId === "") !== (hmacKey === "");
    // "Replace" with nothing to replace it with is not a removal.
    if (half || (hasStored && keyId === "")) return { problem: "eabHalf" };
    if (keyId !== "") eab = { key_id: keyId, hmac_key: hmacKey };
  } else if (!sameAddress(url, stored.directory_url ?? "")) {
    // The daemon keeps a key only for the CA it was given for, and drops it
    // without a word for another.
    return { problem: "eabMoved" };
  }

  if (installed && !form.replaceInstalled) return { problem: "replace" };

  return {
    request: {
      directory_url: url,
      ca_bundle: `${ca}\n`,
      names: parseNames(form.names),
      ...(eab === undefined ? {} : { eab }),
      replace_installed: installed && form.replaceInstalled,
    },
  };
}

/**
 * An attempt is under way, or one that was asked for has not ended. A daemon
 * that restarted counts from zero again, so nothing stays open for ever.
 */
export function acmeBusy(state: TlsAcme): boolean {
  return state.running || state.requested > state.finished;
}

/** While something is about to happen. */
export const ACME_BUSY_POLL_MS = 2_000;
/** While the next attempt is only planned. */
export const ACME_IDLE_POLL_MS = 10_000;

/** How often to read the state again, or `false` for never. */
export function acmePollMs(state: TlsAcme | null | undefined): number | false {
  if (!state?.enabled) return false;
  return acmeBusy(state) || state.next_attempt === null
    ? ACME_BUSY_POLL_MS
    : ACME_IDLE_POLL_MS;
}

export type AcmeActivity = "clock" | "asking" | "unplanned" | "planned";

/** What the board is doing about the next certificate, while ACME is on. */
export function acmeActivity(state: TlsAcme): AcmeActivity {
  if (state.waiting_for_clock) return "clock";
  if (acmeBusy(state)) return "asking";
  return state.next_attempt === null ? "unplanned" : "planned";
}
