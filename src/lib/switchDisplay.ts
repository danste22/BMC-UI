import type { Rate } from "./api/metrics";

export function packetCount(n: number | null, locale: string) {
  if (n == null) return "—";
  if (n < 1000) return n.toLocaleString(locale);
  if (!/^de(-|$)/i.test(locale)) {
    return n.toLocaleString(locale, {
      notation: "compact",
      maximumFractionDigits: 1,
    });
  }
  // German CLDR keeps thousands unabridged in the short compact format.
  const units = ["", "Tsd.", "Mio.", "Mrd.", "Bio.", "Brd."];
  let unit = 1;
  while (unit < units.length - 1 && n / 1000 ** unit >= 999.95) unit++;
  return (
    (n / 1000 ** unit).toLocaleString(locale, { maximumFractionDigits: 1 }) +
    " " +
    units[unit]
  );
}

// Use discrete steps and headroom so minor fluctuations don't resize the trace.
export function trendScale(values: Rate[]) {
  const peak = Math.max(0, ...values.flat().map((n) => n ?? 0));
  const target = peak * 1.08;
  return (
    [
      0.1, 0.25, 0.5, 1, 2.5, 5, 10, 12.5, 25, 50, 100, 125, 250, 500, 1000,
      1250,
    ].find((limit) => limit >= target) ?? target
  );
}
