import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useAxiosWithAuth } from "./_core";
import type { QosPort } from "./qosPolicy";
import { measure, type Reading, type Sample } from "./trafficHistory";

export type { Counters, Rate } from "./trafficHistory";

export interface QosState {
  supported: boolean;
  ports: QosPort[];
  pending: boolean;
  seconds: number;
  id: string;
}
interface Mac {
  port: string;
  mac: string;
  vlan: number | null;
}

export function usePortMetrics(enabled: boolean) {
  const api = useAxiosWithAuth();
  const client = useQueryClient();
  return useQuery({
    queryKey: ["portMetrics"],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Sample>("/bmc/network/switch/metrics", {
        timeout: 5000,
        signal,
      });
      if (
        !Array.isArray(data.ports) ||
        data.ports.length !== 6 ||
        !Number.isFinite(data.uptime) ||
        !data.bond
      )
        throw Error("metrics");
      return measure(data, client.getQueryData<Reading>(["portMetrics"]));
    },
    enabled,
    refetchInterval: (query) =>
      query.state.data?.sample_ms === 500 ? 500 : 1000,
    retry: false,
    gcTime: 0,
  });
}
export function useMacTable(enabled: boolean) {
  const api = useAxiosWithAuth();
  return useQuery({
    queryKey: ["switchMacs"],
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<{ entries: Mac[]; truncated?: boolean }>(
        "/bmc/network/switch/macs",
        {
          timeout: 6500,
          signal,
        }
      );
      if (!Array.isArray(data.entries)) throw Error("macs");
      return data;
    },
    refetchInterval: 20000,
    retry: false,
    gcTime: 0,
  });
}
export function useQos(enabled: boolean) {
  const api = useAxiosWithAuth();
  return useQuery({
    queryKey: ["switchQos"],
    enabled,
    retry: false,
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<QosState>("/bmc/network/switch/qos", {
        timeout: 5000,
        signal,
      });
      if (!Array.isArray(data.ports) || typeof data.supported !== "boolean")
        throw Error("qos");
      return data;
    },
    refetchInterval: 3000,
  });
}
