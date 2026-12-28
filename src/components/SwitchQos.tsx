import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import NodeName from "@/components/NodeName";
import { Button } from "@/components/ui/button";
import { usePortNodeName } from "@/hooks/usePortNodeName";
import { useAxiosWithAuth } from "@/lib/api/_core";
import { bmcdMessage } from "@/lib/api/bmcdMessage";
import { type QosState, useQos } from "@/lib/api/metrics";
import {
  hasLowUplinkRate,
  qosDirections,
  type QosDraft,
  type QosPort,
  qosTestBody,
  samePolicy,
} from "@/lib/api/qosPolicy";
import { isUnanswered } from "@/lib/api/requestTimeout";
import { withNodeName } from "@/lib/nodeNames";
import { cn } from "@/lib/utils";

function display(p: QosPort): QosDraft {
  return {
    ...p,
    ingress: p.ingress ? String(p.ingress / 1000) : "",
    egress: p.egress ? String(p.egress / 1000) : "",
  };
}
const name = (p: string) =>
  p.startsWith("node") ? "Node " + p.slice(4) : p.toUpperCase();
const field =
  "h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm dark:border-neutral-700 dark:bg-neutral-900";
const valid = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 1000;
};
export function SwitchQos() {
  const { t } = useTranslation();
  const nodeNameOf = usePortNodeName();
  // What a screen reader calls a port's boxes.
  const spoken = (port: string) => withNodeName(name(port), nodeNameOf(port));
  const query = useQos(true);
  const api = useAxiosWithAuth();
  const client = useQueryClient();
  const [draft, setDraft] = useState<{
    original: QosPort[];
    rows: QosDraft[];
  } | null>(null);
  const [allowLowUplinkRates, setAllowLowUplinkRates] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const data = query.data;
  const rows =
    (data?.pending ? null : draft?.rows) ?? data?.ports.map(display) ?? [];
  const stale = Boolean(
    draft && data && !data.pending && !samePolicy(draft.original, data.ports)
  );
  const invalid = rows.some((r) => !valid(r.ingress) || !valid(r.egress));
  const lowUplinkRate = hasLowUplinkRate(rows);
  function edit(
    i: number,
    key: "ingress" | "egress" | "priority",
    raw: string
  ) {
    if (!data) return;
    setAllowLowUplinkRates(false);
    setError(null);
    setDraft({
      original: draft?.original ?? data.ports,
      rows: rows.map((r, j) =>
        i === j ? { ...r, [key]: key === "priority" ? Number(raw) : raw } : r
      ),
    });
  }
  async function send(action: "test" | "confirm" | "revert") {
    if (!data) return;
    const body =
      action === "test"
        ? draft &&
          !stale &&
          qosTestBody(rows, draft.original, allowLowUplinkRates)
        : { action, id: data.id };
    if (!body) return;
    setBusy(true);
    setError(null);
    try {
      const result = await api.post<QosState>("/bmc/network/switch/qos", body);
      setDraft(null);
      setAllowLowUplinkRates(false);
      // Keep Confirm and Revert usable even if the next poll fails.
      if (Array.isArray(result.data?.ports)) {
        await client.cancelQueries({ queryKey: ["switchQos"] });
        client.setQueryData(["switchQos"], result.data);
      } else {
        await query.refetch();
      }
    } catch (reason) {
      const status = isAxiosError(reason) ? reason.response?.status : undefined;
      if (status === 412 || status === 428) setError(t("metrics.qosChanged"));
      else if (status === 410 || (status === 400 && action !== "test"))
        setError(t("metrics.qosExpired"));
      else if (status === 409) setError(t("metrics.qosConflict"));
      else if (isUnanswered(reason)) setError(t("ui.changeMayHaveApplied"));
      else
        setError(
          reason instanceof Error ? bmcdMessage(reason) : t("ui.requestFailed")
        );
      await query.refetch();
    } finally {
      setBusy(false);
    }
  }
  if (query.isError && !data)
    return (
      <p role="alert" className="text-sm text-red-700">
        {t("metrics.qosUnavailable")}
      </p>
    );
  if (!data) return <p role="status">{t("metrics.loading")}</p>;
  return (
    <div className="flex flex-col gap-4">
      {query.isError && (
        <p role="status" className="text-sm text-amber-700 dark:text-amber-300">
          {t("metrics.refreshFailed")}
        </p>
      )}
      {!data.supported && (
        <p
          role="alert"
          className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100"
        >
          {t("metrics.qosUnsupported")}
        </p>
      )}
      {data.pending && (
        <div className="rounded-lg border border-amber-300 p-3 text-sm">
          {t("metrics.qosPending", { seconds: data.seconds })}
          <div className="mt-2 flex gap-2">
            <Button disabled={busy} onClick={() => void send("confirm")}>
              {t("switchConfig.confirm")}
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => void send("revert")}
            >
              {t("switchConfig.revertNow")}
            </Button>
          </div>
        </div>
      )}
      <p className="text-sm">{t("metrics.qosDirections")}</p>
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-700",
          !data.supported && "opacity-60"
        )}
      >
        <div className="hidden gap-3 bg-neutral-50 px-4 py-3 text-xs font-semibold md:grid md:grid-cols-[1fr_1fr_1fr_0.7fr] dark:bg-neutral-800">
          <span>{t("metrics.port")}</span>
          {qosDirections.map(({ field, label }) => (
            <span key={field}>{t(label)}</span>
          ))}
          <span>{t("metrics.priority")}</span>
        </div>
        {rows.map((r, i) => (
          <div
            key={r.name}
            className="grid grid-cols-3 items-end gap-3 border-t border-neutral-200 px-4 py-3 md:grid-cols-[1fr_1fr_1fr_0.7fr] md:items-center dark:border-neutral-700"
          >
            <span className="col-span-3 min-w-0 font-semibold md:col-span-1">
              {name(r.name)}
              {nodeNameOf(r.name) && (
                <NodeName
                  name={nodeNameOf(r.name)!}
                  className="ml-2 inline-block align-bottom md:ml-0 md:block"
                />
              )}
            </span>
            {qosDirections.map(({ field: direction, label: key }) => {
              const label = t(key);
              const value = r[direction];
              return (
                <label key={direction} className="flex min-w-0 flex-col gap-1">
                  <span className="text-xs break-words md:hidden">{label}</span>
                  <input
                    aria-label={spoken(r.name) + " " + label}
                    aria-invalid={!valid(value)}
                    className={cn(
                      field,
                      !valid(value) && "border-red-500 ring-1 ring-red-500"
                    )}
                    disabled={!data.supported || busy || data.pending || stale}
                    min="0"
                    max="1000"
                    step="any"
                    type="number"
                    value={value}
                    onChange={(e) => edit(i, direction, e.target.value)}
                    placeholder={t("metrics.unlimited")}
                  />
                </label>
              );
            })}
            <label className="flex min-w-0 flex-col gap-1">
              <span className="text-xs break-words md:hidden">
                {t("metrics.priority")}
              </span>
              <select
                aria-label={spoken(r.name) + " " + t("metrics.priority")}
                className={field}
                disabled={!data.supported || busy || data.pending || stale}
                value={r.priority}
                onChange={(e) => edit(i, "priority", e.target.value)}
              >
                {Array.from({ length: 8 }, (_, n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ))}
      </div>
      {stale ? (
        <div
          role="alert"
          className="space-y-2 text-sm text-amber-800 dark:text-amber-200"
        >
          <p>{t("metrics.qosChanged")}</p>
          <Button
            disabled={busy}
            onClick={() => {
              setDraft(null);
              setAllowLowUplinkRates(false);
              setError(null);
            }}
          >
            {t("metrics.qosDiscard")}
          </Button>
        </div>
      ) : (
        error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )
      )}
      {data.supported && (
        <div className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">
          <p>{t("metrics.qosPauseWarning")}</p>
          <code className="block break-words">
            ethtool -A &lt;interface&gt; rx off tx off
          </code>
        </div>
      )}
      {data.supported && draft && !stale && lowUplinkRate && !data.pending && (
        <div
          role="alert"
          className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100"
        >
          <p>{t("metrics.qosLowUplinkWarning")}</p>
          <label className="mt-3 flex items-start gap-2 font-medium">
            <input
              type="checkbox"
              disabled={busy}
              checked={allowLowUplinkRates}
              onChange={(event) => setAllowLowUplinkRates(event.target.checked)}
            />
            <span>{t("metrics.qosLowUplinkAccept")}</span>
          </label>
        </div>
      )}
      {data.supported && !data.pending && (
        <Button
          disabled={
            busy ||
            !draft ||
            stale ||
            invalid ||
            (lowUplinkRate && !allowLowUplinkRates)
          }
          onClick={() => void send("test")}
        >
          {t("switchConfig.apply")}
        </Button>
      )}
      <p className="text-xs text-neutral-500">{t("metrics.qosHint")}</p>
    </div>
  );
}
