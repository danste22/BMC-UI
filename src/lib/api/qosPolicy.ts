export interface QosPort {
  name: string;
  ingress: number;
  egress: number;
  priority: number;
}

export interface QosDraft {
  name: string;
  ingress: string;
  egress: string;
  priority: number;
}

const LOW_UPLINK_RATE_KBIT = 10_000;

// The limits follow the wire: "into the switch" is what a port receives. What
// comes in on a GE port and what goes out to a node
// are the two ends of one transfer. Do not apply the traffic view's swap.
export const qosDirections = [
  { field: "ingress", label: "metrics.intoSwitch" },
  { field: "egress", label: "metrics.outOfSwitch" },
] as const;

export function samePolicy(
  expected: readonly QosPort[],
  current: readonly QosPort[]
) {
  return (
    expected.length === current.length &&
    expected.every((p, index) => {
      const now = current[index];
      return (
        p.name === now.name &&
        p.ingress === now.ingress &&
        p.egress === now.egress &&
        p.priority === now.priority
      );
    })
  );
}

function toKbit(value: string) {
  const rate = Number(value);
  return rate > 0 ? Math.max(1, Math.round(rate * 1000)) : 0;
}

export function hasLowUplinkRate(rows: readonly QosDraft[]) {
  return rows.some(
    (row) =>
      (row.name === "ge0" || row.name === "ge1") &&
      [row.ingress, row.egress].some((value) => {
        const rate = toKbit(value);
        return rate > 0 && rate < LOW_UPLINK_RATE_KBIT;
      })
  );
}

export function qosTestBody(
  rows: readonly QosDraft[],
  expected: readonly QosPort[],
  allowLowUplinkRates: boolean
) {
  return {
    action: "test" as const,
    expected_ports: expected,
    ports: rows.map((row) => ({
      ...row,
      ingress: toKbit(row.ingress),
      egress: toKbit(row.egress),
    })),
    ...(allowLowUplinkRates ? { allow_low_uplink_rates: true } : {}),
  };
}
