/**
 * The remote collector: whether the BMC sends its system log, and where.
 *
 * `GET` and `PUT /bmc/syslog` are path form only. An older daemon answers
 * with 404, or with 200 and its page of HTML; both mean this board has no
 * collector controls, and the card hides itself.
 *
 * The daemon decides what a host is, because the value is written into a
 * configuration file. The check here only catches what is better not sent:
 * a missing host when forwarding is on, a port that is not a number, and a
 * host that is neither a hostname, an IPv4 address, nor `[IPv6]`.
 *
 * Types stay local until the next `api:refresh`. The pinned document does
 * not name this operation yet.
 */

export const SYSLOG_PATH = "/bmc/syslog";

export const DEFAULT_SYSLOG_PORT = 514;

export type SyslogProtocol = "udp" | "tcp";

export interface SyslogSettings {
  enable: boolean;
  host: string;
  port: number;
  protocol: SyslogProtocol;
}

export type SyslogProblem = "host" | "port" | "protocol";

/** The document, or null for anything else: an older daemon's page of HTML. */
export function syslogSettings(data: unknown): SyslogSettings | null {
  if (typeof data !== "object" || data === null) return null;
  const v = data as Record<string, unknown>;
  if (typeof v.enable !== "boolean") return null;
  if (typeof v.host !== "string") return null;
  if (typeof v.port !== "number" || !Number.isInteger(v.port)) return null;
  if (v.protocol !== "udp" && v.protocol !== "tcp") return null;
  return {
    enable: v.enable,
    host: v.host,
    port: v.port,
    protocol: v.protocol,
  };
}

export function isSyslogProtocol(value: unknown): value is SyslogProtocol {
  return value === "udp" || value === "tcp";
}

/** A port the daemon will take: an integer from 1 to 65535. */
export function parseSyslogPort(text: string): number | null {
  if (!/^[0-9]+$/.test(text.trim())) return null;
  const port = Number(text.trim());
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  return port;
}

/**
 * A hostname, an IPv4 address, or `[IPv6]`. Anything else is refused here
 * so a space or a line break never reaches the configuration file.
 */
export function isSyslogHost(host: string): boolean {
  const value = host.trim();
  if (value === "" || value.length > 253) return false;
  if (/\s/.test(value)) return false;
  if (isIpv4(value)) return true;
  // Four numeric labels are an IPv4 address or nothing: 999.0.0.1 is not a
  // hostname the daemon will write down.
  if (/^[0-9]+(?:\.[0-9]+){3}$/.test(value)) return false;
  if (value.startsWith("[") && value.endsWith("]")) {
    return isIpv6(value.slice(1, -1));
  }
  return isHostname(value);
}

function isIpv4(value: string): boolean {
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^[0-9]{1,3}$/.test(part)) return false;
    if (part.length > 1 && part.startsWith("0")) return false;
    const n = Number(part);
    return n >= 0 && n <= 255;
  });
}

function isIpv6(value: string): boolean {
  if (value === "" || value.includes("[") || value.includes("]")) return false;
  // One `::` at most; hex groups of 1–4 digits. Enough to refuse a hostname
  // in brackets without pretending to be a full parser.
  if ((value.match(/::/g) ?? []).length > 1) return false;
  const halves = value.split("::");
  const groups = halves.flatMap((half) => (half === "" ? [] : half.split(":")));
  if (groups.length === 0) return value === "::";
  if (!value.includes("::") && groups.length !== 8) return false;
  if (value.includes("::") && groups.length > 7) return false;
  return groups.every((group) => /^[0-9A-Fa-f]{1,4}$/.test(group));
}

function isHostname(value: string): boolean {
  if (value.startsWith(".") || value.endsWith(".")) return false;
  const labels = value.split(".");
  return labels.every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label)
  );
}

/**
 * What not to send. Forwarding on needs a host; a host that is present
 * must be one the daemon can write down. Port and protocol are always
 * checked, because disable keeps them.
 */
export function syslogProblem(draft: {
  enable: boolean;
  host: string;
  port: string;
  protocol: string;
}): SyslogProblem | null {
  if (!isSyslogProtocol(draft.protocol)) return "protocol";
  if (parseSyslogPort(draft.port) === null) return "port";
  const host = draft.host.trim();
  if (draft.enable && host === "") return "host";
  if (host !== "" && !isSyslogHost(host)) return "host";
  return null;
}

/** The body of `PUT /bmc/syslog`. Call only when `syslogProblem` is null. */
export function syslogBody(draft: {
  enable: boolean;
  host: string;
  port: string;
  protocol: SyslogProtocol;
}): SyslogSettings {
  return {
    enable: draft.enable,
    host: draft.host.trim(),
    port: parseSyslogPort(draft.port) ?? DEFAULT_SYSLOG_PORT,
    protocol: draft.protocol,
  };
}

export function syslogChanged(
  saved: SyslogSettings,
  draft: {
    enable: boolean;
    host: string;
    port: string;
    protocol: string;
  }
): boolean {
  const port = parseSyslogPort(draft.port);
  return (
    draft.enable !== saved.enable ||
    draft.host.trim() !== saved.host ||
    port !== saved.port ||
    draft.protocol !== saved.protocol
  );
}
