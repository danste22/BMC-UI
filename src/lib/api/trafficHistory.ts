type Count = number | null;
export interface Counters {
  name: string;
  rx_bytes: Count;
  tx_bytes: Count;
  rx_packets: Count;
  tx_packets: Count;
  rx_errors: Count;
  tx_errors: Count;
  rx_crc_errors: Count;
  rx_dropped: Count;
  tx_dropped: Count;
  collisions: Count;
  carrier_changes: Count;
}
export interface Sample {
  history?: Record<string, Rate[]>;
  uptime: number;
  sample_ms?: number;
  ports: Counters[];
  bond: { mode: string; active?: string; slaves: string[] };
}
export type Rate = [Count, Count];
const trendSeconds = 60;
export interface Reading extends Sample {
  trend?: Record<string, Rate[]>;
  history: Record<string, Rate[]>;
}
export function rate(old: Count, current: Count, seconds: number): Count {
  if (
    old == null ||
    current == null ||
    current < old ||
    seconds < 1 ||
    seconds > 30 ||
    !Number.isFinite(seconds)
  )
    return null;
  return ((current - old) * 8) / seconds / 1e6;
}
export function measure(data: Sample, before?: Reading): Reading {
  if (
    data.history &&
    data.ports.every((p) => Array.isArray(data.history?.[p.name]))
  ) {
    // Older daemons pick every other 500 ms sample, starting at the newest.
    // The alternate reply therefore describes a different set of past points.
    // Seed once, then append only newly elapsed seconds on the BMC clock.
    // Keep the unmodified last half-second for the numbers and the flow map.
    const trend: Record<string, Rate[]> = {};
    const elapsed = Math.floor(data.uptime) - Math.floor(before?.uptime ?? 0);
    for (const port of data.ports) {
      const key = port.name;
      const incoming = data.history[key].slice(-trendSeconds);
      const old = before?.trend?.[key];
      if (
        !before ||
        !old?.length ||
        data.uptime < before.uptime ||
        elapsed >= trendSeconds
      ) {
        trend[key] = incoming;
      } else if (elapsed === 0) {
        trend[key] = old;
      } else {
        // A shorter reply from an older BMC may follow a link transition.
        const fresh = incoming.slice(-elapsed);
        const gaps = Array.from(
          { length: elapsed - fresh.length },
          (): Rate => [null, null]
        );
        trend[key] = [...old, ...gaps, ...fresh].slice(-trendSeconds);
      }
    }
    return { ...data, history: data.history, trend };
  }
  // Compatibility with a BMC still running the on-demand counters endpoint.
  const history: Reading["history"] = {};
  for (const port of data.ports) {
    const old = before?.ports.find((p) => p.name === port.name);
    const delta = data.uptime - (before?.uptime ?? 0);
    if (!before || !old || delta < 0 || delta > 30) {
      history[port.name] = [];
      continue;
    }
    const previous = before.history[port.name] ?? [];
    if (delta === 0) {
      history[port.name] = previous;
      continue;
    }
    const latest: Rate =
      old.carrier_changes === port.carrier_changes
        ? [
            rate(old.rx_bytes, port.rx_bytes, delta),
            rate(old.tx_bytes, port.tx_bytes, delta),
          ]
        : [null, null];
    history[port.name] = [...previous.slice(-29), latest];
  }
  return { ...data, history };
}
