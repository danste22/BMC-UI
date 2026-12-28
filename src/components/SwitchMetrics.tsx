import {
  ArrowDown,
  ArrowDownLeft,
  ArrowUp,
  ArrowUpRight,
  Cpu,
  EthernetPort,
  Network,
  Search,
  Server,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import NodeName from "@/components/NodeName";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { usePortNodeName } from "@/hooks/usePortNodeName";
import type { SwitchPort } from "@/lib/api/get";
import {
  type Counters,
  type Rate,
  useMacTable,
  usePortMetrics,
} from "@/lib/api/metrics";
import { withNodeName } from "@/lib/nodeNames";
import { packetCount, trendScale } from "@/lib/switchDisplay";
import { cn } from "@/lib/utils";

const box =
  "min-w-0 overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-700";
const row = "border-t border-neutral-200 px-4 py-3 dark:border-neutral-700";
const header =
  "bg-neutral-50 px-4 py-3 text-xs font-semibold text-neutral-500 dark:bg-neutral-800/60 dark:text-neutral-400";
const rx = "text-teal-700 dark:text-teal-300";
const tx = "text-blue-700 dark:text-sky-300";
const errors = [
  ["rx_errors", "rxErrors"],
  ["tx_errors", "txErrors"],
  ["rx_crc_errors", "crc"],
  ["rx_dropped", "rxDrops"],
  ["tx_dropped", "txDrops"],
  ["collisions", "collisions"],
  ["carrier_changes", "changes"],
] as const;
function name(port: string) {
  return port.startsWith("node") ? "Node " + port.slice(4) : port.toUpperCase();
}
function count(n: number | null) {
  return n == null ? "—" : n.toLocaleString();
}
function amount(n: number | null) {
  if (n == null) return "—";
  const unit = Math.min(5, Math.floor(Math.log10(Math.max(1, n)) / 3));
  return (
    (n / 1000 ** unit).toLocaleString(undefined, { maximumFractionDigits: 2 }) +
    " " +
    ["B", "kB", "MB", "GB", "TB", "PB"][unit]
  );
}
function PortLabel({ port, links }: { port: string; links: SwitchPort[] }) {
  const { t } = useTranslation();
  const nodeName = usePortNodeName()(port);
  const link = links.find((l) => l.name === port);
  return (
    <div className="flex min-w-0 items-center gap-2 text-sm font-semibold">
      <EthernetPort
        size={18}
        className={cn(
          "shrink-0",
          link?.link ? "text-green-700 dark:text-lime-400" : "text-neutral-400"
        )}
      />
      <div className="min-w-0">
        {name(port)}
        {nodeName && <NodeName name={nodeName} className="block" />}
        <div className="text-xs font-normal text-neutral-500 dark:text-neutral-400">
          {link?.link
            ? link.speed_mbps
              ? `${link.speed_mbps} Mbit/s`
              : "—"
            : t("metrics.idle")}
        </div>
      </div>
    </div>
  );
}
function Trend({ values }: { values: Rate[] }) {
  const max = trendScale(values);
  return (
    <svg
      aria-hidden="true"
      className="hidden h-10 w-full lg:block"
      viewBox="0 0 120 40"
      preserveAspectRatio="none"
    >
      <path d="M0 37H120" stroke="currentColor" opacity=".14" />
      {([0, 1] as const).map((i) => (
        <polyline
          key={i}
          points={values
            .map(
              (p, j) =>
                `${118 - (values.length - 1 - j) * 2},${36 - ((p[i] ?? 0) / max) * 32}`
            )
            .join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className={i === 0 ? rx : tx}
        />
      ))}
    </svg>
  );
}
function formatRate(n: number | null | undefined) {
  return n == null
    ? "—"
    : n > 0 && n < 0.01
      ? "<0.01"
      : n.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
}

// Switch TX is node RX. Keep the sampled counters and diagnostic data intact.
function traffic(
  port: Counters,
  history: Rate[],
  trend: Rate[],
  links: SwitchPort[]
) {
  const node = port.name.startsWith("node");
  const values = node ? trend.map<Rate>(([rx, tx]) => [tx, rx]) : trend;
  const up = links.some((l) => l.name === port.name && l.link);
  const sample = up ? history[history.length - 1] : undefined;
  const combined = (sample?.[0] ?? 0) + (sample?.[1] ?? 0);
  return {
    // Count each transfer once, before swapping directions for the node UI.
    ingress: up ? (sample?.[0] ?? null) : 0,
    load: combined >= 0.064 ? combined : 0, // 64 kbit/s, display only
    port,
    node,
    values,
    up,
    latest: sample && node ? ([sample[1], sample[0]] as Rate) : sample,
  };
}

type TrafficRow = ReturnType<typeof traffic>;

const download = "text-sky-400";
const upload = "text-violet-400";

function Branches({
  ports,
  peak,
  uplinks = false,
}: {
  ports: TrafficRow[];
  peak: number;
  uplinks?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [{ width, height }, resize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => resize(entry.contentRect));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  // The narrow layout stacks the same three columns vertically.
  const horizontal = height > 100;
  const length = horizontal ? width : height;
  const span = horizontal ? height : width;
  const point = (along: number, across: number) =>
    horizontal ? `${along},${across}` : `${across},${along}`;
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className={cn(
        "h-20 w-full min-w-0 md:h-full md:w-[calc(100%+3.25rem)]",
        uplinks && "md:-ml-13"
      )}
    >
      {ports.map(({ port, latest, load }, index) => {
        const pos = index - (ports.length - 1) / 2;
        const edge = ((index + 0.5) * span) / ports.length;
        const hub = span / 2 + pos * (horizontal ? 20 : 32);
        const start = uplinks ? edge : hub;
        const end = uplinks ? hub : edge;
        const bend = length * (uplinks ? 0.5 : Math.abs(pos) > 1 ? 0.32 : 0.68);
        const route = (offset: number) => {
          const pivot = bend - Math.sign(end - start) * offset;
          return `M${point(0, start + offset)} L${point(pivot, start + offset)} L${point(pivot, end + offset)} L${point(length, end + offset)}`;
        };
        const weight = 1.5 + 11 * Math.sqrt(load / peak);
        const duplex = load > 0 && !!latest?.[0] && !!latest?.[1];
        const thickness = duplex ? Math.max(4, weight) : weight;
        return (
          <g
            key={port.name}
            data-port={port.name}
            fill="none"
            strokeLinejoin="round"
            strokeWidth={thickness}
          >
            {!load && (
              <path
                d={route(0)}
                stroke="currentColor"
                className="text-zinc-600"
              />
            )}
            {latest?.map((rate, dir) => {
              if (!load || !rate) return null;
              const size = duplex
                ? 1.5 + ((thickness - 3) * rate) / load
                : thickness;
              const offset = ((dir ? 1 : -1) * (thickness - size)) / 2;
              const d = route(offset);
              return (
                <g
                  key={dir}
                  data-direction={dir ? "upload" : "download"}
                  strokeWidth={size}
                  stroke="currentColor"
                  className={dir ? upload : download}
                >
                  <path d={d} opacity=".68" />
                  <path
                    d={d}
                    strokeDasharray="2 6"
                    className="motion-reduce:hidden"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="0"
                      to={dir ? "8" : "-8"}
                      dur={`${0.65 / (1 + Math.log10(1 + rate))}s`}
                      repeatCount="indefinite"
                    />
                  </path>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function Devices({ ports }: { ports: TrafficRow[] }) {
  const { t } = useTranslation();
  const nodeNameOf = usePortNodeName();
  return (
    <div className="flex md:h-full md:flex-col">
      {ports.map(({ port, node, latest, up, load }) => {
        const nodeName = nodeNameOf(port.name);
        const Icon = node ? Cpu : EthernetPort;
        return (
          <div
            key={port.name}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] tabular-nums md:pt-10 md:text-xs",
              load ? "text-zinc-100" : "text-zinc-400"
            )}
          >
            <Icon size={28} strokeWidth={1.6} />
            <b>{name(port.name)}</b>
            {nodeName && (
              // The dialog is dark in both themes, so the muted colour of the
              // page would be too dim here.
              <NodeName
                name={nodeName}
                className="w-full px-1 text-center text-zinc-400"
              />
            )}
            {up ? (
              <div className="flex flex-col items-center md:flex-row md:gap-2">
                {([0, 1] as const).map((dir) => {
                  const Arrow = dir ? ArrowUp : ArrowDown;
                  return (
                    <span
                      key={dir}
                      className={cn(
                        "flex items-center",
                        load && latest?.[dir]
                          ? dir
                            ? upload
                            : download
                          : "text-zinc-400"
                      )}
                    >
                      <Arrow size={13} />
                      <span className="sr-only">{dir ? "TX " : "RX "}</span>
                      {formatRate(latest?.[dir])}
                    </span>
                  );
                })}
              </div>
            ) : (
              <span className="text-center">{t("metrics.idle")}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function DataFlow({ rows }: { rows: TrafficRow[] }) {
  const { t } = useTranslation();
  // Keep background traffic thin even when every port is nearly idle.
  const peak = Math.max(100, ...rows.map((r) => r.load));
  const total = rows.reduce<number | null>(
    (sum, r) => (sum == null || r.ingress == null ? null : sum + r.ingress),
    0
  );
  const uplinks = rows.filter((r) => !r.node);
  const nodes = rows.filter((r) => r.node);
  const nodeNameOf = usePortNodeName();
  // A name is one more line under each of the four nodes, and they need the
  // height for it.
  const named = nodes.some((r) => nodeNameOf(r.port.name));
  return (
    <Dialog>
      <DialogTrigger className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 font-semibold text-neutral-800 hover:bg-neutral-100 dark:border-neutral-600 dark:text-neutral-100 dark:hover:bg-neutral-800">
        <Network size={16} />
        {t("metrics.flow")}
      </DialogTrigger>
      <DialogContent className="max-h-[94dvh] w-[96vw] max-w-5xl overflow-auto rounded-2xl border-zinc-700 bg-[#131416] p-3 text-white transition-none sm:max-w-5xl sm:p-6 dark:bg-[#131416]">
        <DialogTitle className="flex items-center gap-2 text-white">
          <Network size={20} />
          {t("metrics.flow")}
        </DialogTitle>
        <div
          className={cn(
            "grid grid-cols-1 items-center border-y border-zinc-800 py-5 md:grid-cols-[9rem_1fr_10rem_1fr_9rem]",
            named ? "md:h-[560px]" : "md:h-[480px]"
          )}
        >
          <Devices ports={uplinks} />
          <Branches peak={peak} ports={uplinks} uplinks />
          <div className="mx-auto flex h-24 w-40 flex-col items-center justify-center gap-2 rounded-xl border border-zinc-600 bg-zinc-800 text-sm font-semibold text-white">
            <span className="flex items-center gap-2 text-xs text-slate-200">
              <Server size={16} />
              TP2 Switch
            </span>
            <span className="text-xl tabular-nums">
              {formatRate(total)}{" "}
              <span className="text-xs font-normal">Mbit/s</span>
            </span>
          </div>
          <Branches peak={peak} ports={nodes} />
          <Devices ports={nodes} />
        </div>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold">
          <span className={download}>↓ RX · {t("metrics.ingress")}</span>
          <span className={upload}>↑ TX · {t("metrics.egress")}</span>
          <span>Mbit/s</span>
        </div>
        <DialogDescription className="text-center text-xs text-zinc-400">
          {t("metrics.flowScale")}
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
}

function Throughput({
  port,
  values,
  latest,
  node,
}: ReturnType<typeof traffic>) {
  const { t, i18n } = useTranslation();
  return (
    <>
      {(["rx", "tx"] as const).map((dir, i) => {
        const n = latest?.[i];
        const counter = node ? (dir === "rx" ? "tx" : "rx") : dir;
        const bytes = port[`${counter}_bytes`];
        const packets = port[`${counter}_packets`];
        const locale = i18n.resolvedLanguage ?? i18n.language;
        return (
          <div key={dir} className="min-w-0 text-right">
            <div className={cn("font-semibold", i === 0 ? rx : tx)}>
              <span className="mr-1 md:hidden">{dir.toUpperCase()}</span>
              {formatRate(n)}
              <span className="ml-1 text-[11px] font-normal">Mbit/s</span>
            </div>
            <div
              className="mt-1 text-xs text-neutral-500 dark:text-neutral-400"
              title={
                count(bytes) +
                " B · " +
                (packets?.toLocaleString(locale) ?? "—") +
                " " +
                t("metrics.packets")
              }
            >
              {amount(bytes)} · {packetCount(packets, locale)}{" "}
              {t("metrics.packets")}
            </div>
          </div>
        );
      })}
      <Trend values={values} />
    </>
  );
}

function MacTable({
  links,
  entries,
}: {
  links: SwitchPort[];
  entries: NonNullable<ReturnType<typeof useMacTable>["data"]>["entries"];
}) {
  const { t } = useTranslation();
  const nodeNameOf = usePortNodeName();
  const [query, search] = useState("");
  const [filter, select] = useState("");
  const normalize = (s: string) => s.toLowerCase().replace(/[:.\s-]/g, "");
  const rows = entries.filter(
    (e) =>
      (!filter || e.port === filter) &&
      normalize(e.mac).includes(normalize(query))
  );
  const ports = links.map((l) => l.name);
  if (entries.some((e) => e.port === "bond0")) ports.push("bond0");
  const cols = "grid grid-cols-[1fr_2fr_0.6fr] items-center gap-1";
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex h-10 min-w-0 flex-1 basis-52 items-center gap-2 rounded-lg border border-neutral-300 px-3 dark:border-neutral-600">
          <Search size={16} />
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            aria-label={t("metrics.search")}
            placeholder={t("metrics.search")}
            className="min-w-0 flex-1 bg-transparent"
          />
        </label>
        <select
          aria-label={t("metrics.filter")}
          className="h-10 max-w-60 min-w-0 truncate rounded-lg border border-neutral-300 bg-white px-2 dark:border-neutral-600 dark:bg-neutral-900"
          value={filter}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">{t("metrics.all")}</option>
          {ports.map((p) => (
            <option key={p} value={p}>
              {withNodeName(name(p), nodeNameOf(p))}
            </option>
          ))}
        </select>
        <span className="tabular-nums">
          {rows.length} / {entries.length}
        </span>
      </div>
      <div className={cn(box, "max-h-[55vh] overflow-y-auto")}>
        <div
          className={cn(
            cols,
            header,
            "sticky top-0 bg-neutral-50 dark:bg-neutral-800"
          )}
        >
          <span>{t("metrics.port")}</span>
          <span>MAC</span>
          <span className="text-right">VLAN</span>
        </div>
        {rows.map((e) => (
          <div
            key={e.port + e.mac + e.vlan}
            className={cn(cols, row, "text-xs sm:text-sm")}
          >
            <div className="min-w-0">
              <b>{name(e.port)}</b>
              {nodeNameOf(e.port) && (
                <NodeName name={nodeNameOf(e.port)!} className="block" />
              )}
            </div>
            <span className="font-mono select-all">{e.mac}</span>
            <span className="text-right tabular-nums">{e.vlan ?? "—"}</span>
          </div>
        ))}
        {!rows.length && (
          <p className={cn(row, "text-center text-sm")}>{t("metrics.empty")}</p>
        )}
      </div>
      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        {t("metrics.learned")}
      </p>
    </div>
  );
}

export function SwitchMetrics({
  view,
  links,
}: {
  view: "traffic" | "errors" | "macs";
  links: SwitchPort[];
}) {
  const { t } = useTranslation();
  const stats = usePortMetrics(view !== "macs");
  const macs = useMacTable(view === "macs");
  const query = view === "macs" ? macs : stats;
  if (query.isError && !query.data)
    return (
      <button
        className="p-3 text-sm text-red-600"
        onClick={() => void query.refetch()}
      >
        {t("metrics.unavailable")}
      </button>
    );
  if (!query.data) return <p role="status">{t("metrics.loading")}</p>;
  const data = stats.data;
  const error = view === "errors";
  const rows =
    view === "traffic" && data
      ? data.ports.map((port) =>
          traffic(
            port,
            data.history[port.name],
            data.trend?.[port.name] ?? data.history[port.name],
            links
          )
        )
      : [];
  const cols = error
    ? "md:grid-cols-[1.25fr_repeat(7,1fr)]"
    : "md:grid-cols-[1fr_2fr_2fr] lg:grid-cols-[1.1fr_2fr_2fr_1.2fr]";
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {query.isError && (
        <button
          className="text-left text-sm text-amber-700 dark:text-amber-300"
          onClick={() => void query.refetch()}
        >
          {t("metrics.refreshFailed")} {t("metrics.refresh")}
        </button>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        {data && view !== "macs" && (
          <span>
            {t("metrics.bond")} ·{" "}
            <b>
              {data.bond.mode === "independent"
                ? t("metrics.independent")
                : data.bond.mode === "802.3ad"
                  ? "LACP"
                  : data.bond.mode === "active-backup"
                    ? t("metrics.backup")
                    : data.bond.mode}
            </b>{" "}
            {data.bond.slaves.map(name).join(" + ")}{" "}
            {data.bond.active &&
              ` · ${t("metrics.activePort")} ${name(data.bond.active)}`}
          </span>
        )}
        {view === "traffic" && <DataFlow rows={rows} />}
        <span className="ml-auto">
          {t("metrics.latest")} ·{" "}
          {new Date(query.dataUpdatedAt).toLocaleTimeString()}
        </span>
      </div>
      {view === "macs" && macs.data ? (
        <>
          {macs.data.truncated && (
            <p
              role="status"
              className="text-sm text-amber-700 dark:text-amber-300"
            >
              {t("metrics.macsTruncated")}
            </p>
          )}
          <MacTable entries={macs.data.entries} links={links} />
        </>
      ) : (
        data && (
          <>
            <div className={box}>
              <div
                className={cn(
                  header,
                  cols,
                  "hidden items-center gap-3 text-right md:grid"
                )}
              >
                <span className="text-left">{t("metrics.port")}</span>
                {error ? (
                  errors.map(([key, label]) => (
                    <span key={key}>{t(`metrics.${label}` as const)}</span>
                  ))
                ) : (
                  <>
                    <span
                      className={cn(rx, "flex items-center justify-end gap-1")}
                    >
                      <ArrowDownLeft size={15} /> RX · {t("metrics.ingress")}
                    </span>
                    <span
                      className={cn(tx, "flex items-center justify-end gap-1")}
                    >
                      <ArrowUpRight size={15} /> TX · {t("metrics.egress")}
                    </span>
                    <span className="hidden text-center lg:block">
                      {t("metrics.history")}
                    </span>
                  </>
                )}
              </div>
              {data.ports.map((port, index) => (
                <div
                  key={port.name}
                  className={cn(
                    row,
                    cols,
                    "grid grid-cols-2 items-center gap-3 text-sm tabular-nums"
                  )}
                >
                  <div className="col-span-2 min-w-0 md:col-span-1">
                    <PortLabel port={port.name} links={links} />
                  </div>
                  {error ? (
                    errors.map(([key, label]) => (
                      <div
                        key={key}
                        className="flex flex-wrap items-center justify-between gap-1 md:justify-end"
                      >
                        <span className="text-xs text-neutral-500 md:hidden dark:text-neutral-400">
                          {t(`metrics.${label}` as const)}
                        </span>
                        <span
                          className={cn(
                            "break-all",
                            port[key] &&
                              key !== "carrier_changes" &&
                              "font-semibold text-amber-700 dark:text-amber-400"
                          )}
                        >
                          {count(port[key])}
                        </span>
                      </div>
                    ))
                  ) : (
                    <Throughput {...rows[index]} />
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs leading-5 text-neutral-500 dark:text-neutral-400">
              {t(error ? "metrics.counters" : "metrics.perspective")}
            </p>
          </>
        )
      )}
    </div>
  );
}
