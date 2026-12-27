import { PencilIcon, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import ConfirmationModal from "@/components/ConfirmationModal";
import TextField from "@/components/TextField";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useDebounced } from "@/hooks/useDebounced";
import { ValidationRefused } from "@/lib/api/get";
import {
  epochMillis,
  type SwitchDocument,
  type SwitchPort,
  useNodeInfoQuery,
  useSwitchPortsQuery,
  useSwitchPresetsQuery,
  useSwitchQuery,
  useSwitchValidationQuery,
} from "@/lib/api/get";
import {
  applyBodyToSend,
  remainingSeconds,
  windowInRange,
} from "@/lib/api/pendingChange";
import {
  useApplySwitchMutation,
  useConfirmSwitchMutation,
  useRevertSwitchMutation,
} from "@/lib/api/set";
import { classifyApply } from "@/lib/api/switchApply";
import {
  BMC_PORT,
  BOND_PORT,
  documentFrom,
  type Draft,
  draftFrom,
  isLag,
  isSlave,
  type PortDraft,
  portOrder,
  supportsLag,
  unparsed,
  vlansOf,
  withLag,
  withoutLag,
} from "@/lib/api/switchDraft";
import { bytesLabel } from "@/lib/format";
import { nodeOwnName } from "@/lib/nodeNames";
import { cn } from "@/lib/utils";

/**
 * What a port's cable is doing, in one short phrase.
 *
 * Three states and they are not the same kind of news. **Not probed** is red:
 * the switch driver never saw the port, so a module is cut off while the BMC
 * reporting it stays perfectly reachable -- the failure that used to be
 * invisible here. **Down** is amber and ordinary for an unplugged uplink.
 * **Up** carries the negotiated rate, because a gigabit port that came up at
 * 100/half is a bad cable and reads as fine everywhere else.
 */
function LinkCell({ port }: { port: SwitchPort | undefined }) {
  const { t } = useTranslation();

  if (!port) return <span className="text-muted-foreground">—</span>;

  if (!port.present) {
    return (
      <span className="font-medium text-destructive">
        {t("network.switchPortAbsent")}
      </span>
    );
  }

  if (!port.link) {
    return <span className="text-warning">{t("network.switchPortDown")}</span>;
  }

  // "1 Gb", not "1000 Mb/s · full duplex". The long form was most of the
  // table's width and pushed it into a horizontal scrollbar in a column.
  // Half duplex is the one that matters -- a gigabit port that negotiated
  // half is a bad cable -- so it is the only duplex worth the space.
  const speed = port.speed_mbps ?? null;
  const rate =
    speed === null
      ? ""
      : speed >= 1000
        ? `${String(speed / 1000)} Gb`
        : `${String(speed)} Mb`;
  const half =
    port.duplex === "half" ? t("network.switchPortDuplexHalf") : null;

  return (
    <span className="whitespace-nowrap">
      {t("network.switchPortUp")}
      {rate !== "" && (
        <span className="ml-2 text-muted-foreground">{rate}</span>
      )}
      {half && <span className="ml-2 text-warning">{half}</span>}
    </span>
  );
}

/** Cumulative since the switch came up, so a down port with bytes behind it
 * is a link that dropped rather than one that never came up. */
function TrafficCell({ port }: { port: SwitchPort | undefined }) {
  const { t } = useTranslation();
  if (!port?.present) return <span className="text-muted-foreground">—</span>;

  return (
    <span className="text-muted-foreground">
      {t("network.switchPortTraffic", {
        rx: bytesLabel(port.rx_bytes ?? 0),
        tx: bytesLabel(port.tx_bytes ?? 0),
      })}
    </span>
  );
}

/** The port's name, with the BMC, bond, or LACP slave marked. */
function PortName({
  name,
  lag,
  backup,
}: {
  name: string;
  lag: boolean;
  backup: boolean;
}) {
  const { t } = useTranslation();
  const { data: nodeInfo } = useNodeInfoQuery();
  // node1..node4 carry the node's own name (Power Control, Edit) when it has
  // one, the way bmc carries "this board": the ports are what a person wires
  // VLANs to, and they know their nodes by name.
  const nodeMatch = /^node([1-4])$/.exec(name);
  const nodeName = nodeMatch
    ? nodeOwnName(
        nodeInfo,
        Number(nodeMatch[1]) - 1,
        t("nodes.node", { nodeId: Number(nodeMatch[1]) })
      )
    : null;
  const note =
    name === BMC_PORT
      ? t("switchConfig.thisBoard")
      : name === BOND_PORT
        ? t(backup ? "metrics.backup" : "switchConfig.lacpUplink")
        : isSlave(lag, name)
          ? t("switchConfig.bondSlave")
          : null;

  return (
    <>
      <span className="font-medium">{name}</span>
      {note && (
        <span className="ml-2 text-xs whitespace-nowrap text-muted-foreground">
          {note}
        </span>
      )}
      {!note && nodeName && (
        <span
          data-slot="node-name"
          title={nodeName}
          className="ml-2 inline-block max-w-40 truncate align-bottom text-xs text-muted-foreground"
        >
          {nodeName}
        </span>
      )}
    </>
  );
}

/** One VLAN as a badge, with its name when it has one. */
function VlanBadge({ vid, name }: { vid: string; name?: string }) {
  return (
    <Badge variant="outline" className="tabular-nums">
      {vid}
      {name && <span className="text-muted-foreground">{name}</span>}
    </Badge>
  );
}

interface SwitchTableProps {
  ports: SwitchPort[] | undefined;
  linkSpeedSettings?: boolean;
  /**
   * The VLAN layout. Absent on a daemon with no switch configuration: the
   * table is then link and traffic only, which is the older feature and the
   * one people arrive looking for.
   */
  draft?: Draft;
  /** Absent means the VLAN cells are read-only: the view mode. */
  onChange?: (next: Draft) => void;
  warningsFor: (port: string) => string[];
  bad: Set<string>;
}

/**
 * Every port once: what its cable is doing and which VLANs it is on.
 *
 * This was two cards listing the same seven ports -- link and traffic in one,
 * VLANs in the other -- so connecting "node1 is up" with "node1 is on VLAN 1"
 * meant reading down two tables. One row per port now, and in edit mode the
 * VLAN cells turn into boxes where they stand.
 *
 * The BMC's tagged cell cannot be typed in: this board reads untagged frames
 * only, so a tag there is traffic it cannot see, and the board refuses such a
 * document. Saying so with a disabled box is kinder than saying it with a
 * refusal after the fact.
 */
function SwitchTable({
  ports,
  linkSpeedSettings,
  draft,
  onChange,
  warningsFor,
  bad,
}: SwitchTableProps) {
  const { t } = useTranslation();
  const byName = new Map((ports ?? []).map((port) => [port.name, port]));

  const set = (name: string, field: keyof PortDraft, value: string) => {
    if (!onChange || !draft) return;
    onChange({
      ...draft,
      ports: {
        ...draft.ports,
        [name]: { ...draft.ports[name], [field]: value },
      },
    });
  };

  const badges = (text: string) => {
    const vids = text
      .split(",")
      .map((piece) => piece.trim())
      .filter((piece) => piece !== "");
    if (vids.length === 0) {
      return <span className="text-muted-foreground">—</span>;
    }
    return (
      <span className="flex flex-wrap gap-1">
        {vids.map((v) => (
          <VlanBadge key={v} vid={v} name={draft?.names[v]} />
        ))}
      </span>
    );
  };

  // With filtering off the switch does not read the VLAN columns at all.
  // They stay editable -- setting a layout up and then turning filtering on
  // is the sane order -- but at full strength they would be showing numbers
  // that mean nothing yet. Only those columns fade; the link state is live.
  const faded = draft && !draft.filtering && "opacity-50";
  // On a phone, five columns do not fit. In view mode the VLANs fold under
  // the port name instead; in edit mode the boxes are the point, so the
  // table keeps them and scrolls.
  const narrowHidden = !onChange && "hidden sm:table-cell";
  const vlanHead = cn(faded, narrowHidden);
  const vlanCell = cn("align-top", faded, narrowHidden);
  const lag = draft ? isLag(draft.second_uplink) : false;
  const rows = portOrder(lag);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("switchConfig.port")}</TableHead>
          <TableHead>{t("switchConfig.link")}</TableHead>
          <TableHead className="hidden md:table-cell">
            {t("switchConfig.traffic")}
          </TableHead>
          {draft && (
            <>
              <TableHead className={vlanHead}>
                {t("switchConfig.untagged")}
              </TableHead>
              <TableHead className={vlanHead}>
                {t("switchConfig.tagged")}
              </TableHead>
            </>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((name) => {
          const isBmc = name === BMC_PORT;
          const slave = isSlave(lag, name);
          const vlanLocked = isBmc || slave;
          const port = byName.get(name);
          const vlan = draft?.ports[name];
          const warnings = warningsFor(name);
          return (
            <TableRow key={name}>
              <TableCell className="align-top">
                <PortName
                  name={name}
                  lag={lag}
                  backup={draft?.second_uplink === "active-backup"}
                />
                {vlan && !onChange && (
                  <div
                    className={cn(
                      "mt-1 flex flex-col gap-1 text-xs text-muted-foreground sm:hidden",
                      faded
                    )}
                  >
                    <span className="flex items-center gap-1">
                      {t("switchConfig.untagged")} {badges(vlan.untagged)}
                    </span>
                    {!vlanLocked && vlan.tagged.trim() !== "" && (
                      <span className="flex items-center gap-1">
                        {t("switchConfig.tagged")} {badges(vlan.tagged)}
                      </span>
                    )}
                  </div>
                )}
              </TableCell>
              <TableCell className="align-top">
                {isBmc || name === BOND_PORT ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    <LinkCell port={port} />
                    {linkSpeedSettings &&
                      draft &&
                      port?.present &&
                      (onChange ? (
                        <select
                          className="w-fit rounded-md border bg-background px-1 text-xs"
                          aria-label={t("metrics.linkSpeedFor", { port: name })}
                          value={draft.linkSpeeds?.[name] ?? "auto"}
                          onChange={(event) => {
                            const value = event.target.value;
                            const linkSpeeds = { ...draft.linkSpeeds };
                            if (value === "auto") delete linkSpeeds[name];
                            else
                              linkSpeeds[name] = Number(value) as
                                10 | 100 | 1000;
                            onChange({ ...draft, linkSpeeds });
                          }}
                        >
                          <option value="auto">{t("metrics.autoSpeed")}</option>
                          {[10, 100, 1000].map((speed) => (
                            <option key={speed} value={speed}>
                              {speed} {t("metrics.rate")}
                            </option>
                          ))}
                        </select>
                      ) : (
                        draft.linkSpeeds?.[name] !== undefined && (
                          <span className="text-xs text-muted-foreground">
                            {t("metrics.linkSpeedFor", { port: name })}:{" "}
                            {draft.linkSpeeds[name]} {t("metrics.rate")}
                          </span>
                        )
                      ))}
                    {/* Traffic folds under the link on narrow screens, so
                      five columns never scroll sideways. */}
                    <span className="text-xs md:hidden">
                      <TrafficCell port={port} />
                    </span>
                  </div>
                )}
              </TableCell>
              <TableCell className="hidden align-top md:table-cell">
                {isBmc || name === BOND_PORT ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <TrafficCell port={port} />
                )}
              </TableCell>
              {vlan && (
                <>
                  <TableCell className={vlanCell}>
                    {onChange ? (
                      <Input
                        className="h-7 w-20 tabular-nums"
                        aria-invalid={bad.has(`${name}.untagged`)}
                        aria-label={t("switchConfig.untaggedOn", {
                          port: name,
                        })}
                        value={vlan.untagged}
                        disabled={slave}
                        placeholder={
                          slave
                            ? t("switchConfig.never")
                            : t("switchConfig.none")
                        }
                        title={
                          slave ? t("switchConfig.bondSlaveHint") : undefined
                        }
                        onChange={(e) => set(name, "untagged", e.target.value)}
                      />
                    ) : (
                      badges(vlan.untagged)
                    )}
                    {warnings.length > 0 && (
                      <div className="mt-1 max-w-xs text-xs whitespace-normal text-warning">
                        {warnings.join(" ")}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className={vlanCell}>
                    {onChange ? (
                      <Input
                        className="h-7 w-32 tabular-nums"
                        aria-invalid={bad.has(`${name}.tagged`)}
                        aria-label={t("switchConfig.taggedOn", { port: name })}
                        value={vlanLocked ? "" : vlan.tagged}
                        disabled={vlanLocked}
                        placeholder={
                          vlanLocked
                            ? t("switchConfig.never")
                            : t("switchConfig.none")
                        }
                        title={
                          isBmc
                            ? t("switchConfig.bmcUntaggedOnly")
                            : slave
                              ? t("switchConfig.bondSlaveHint")
                              : undefined
                        }
                        onChange={(e) => set(name, "tagged", e.target.value)}
                      />
                    ) : (
                      badges(vlanLocked ? "" : vlan.tagged)
                    )}
                  </TableCell>
                </>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

/** A setting as a switch with a short label and a line of explanation. */
function Toggle({
  id,
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <Field orientation="horizontal" className="items-start">
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <FieldDescription>{description}</FieldDescription>
      </FieldContent>
    </Field>
  );
}

/**
 * The on-board switch: what each port is doing, and which ports can talk to
 * which.
 *
 * The most-asked feature on the public roadmap, and the one with the sharpest
 * failure. A wrong VLAN on the BMC's own port takes the board off the
 * network, and the thing you would use to undo it is this page.
 *
 * So the page never applies anything it keeps. An apply puts the change on
 * the switch and starts a window; confirming is a second request, and the
 * fact that it arrives at all is the proof that the new configuration works.
 * If this page cannot reach the board there is nothing to press, and the
 * board puts the old configuration back by itself. That is the design
 * working, not a failure.
 *
 * TWO THINGS THIS PAGE NEVER DOES. It never expands a preset itself -- the
 * board returns each preset's full table -- and it never judges a document.
 * Both for the same reason: a client that computed its own answer would
 * eventually disagree with the board, and the way that disagreement surfaces
 * is a board nobody can reach.
 *
 * One card and one table: every port once, with its link, its traffic and
 * its VLANs. Read-only until Edit, when the VLAN cells become boxes in place
 * and the presets, switches and names appear around the table.
 */
export default function SwitchConfig() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const state = useSwitchQuery();
  const presets = useSwitchPresetsQuery();
  const portsQuery = useSwitchPortsQuery();
  const apply = useApplySwitchMutation();
  const confirm = useConfirmSwitchMutation();
  const revert = useRevertSwitchMutation();

  const [editing, setEditing] = useState(false);
  const [edited, setEdited] = useState<Draft | null>(null);
  const [preset, setPreset] = useState<string | null>(null);
  /**
   * Seconds to confirm within, or null while the board's default stands.
   *
   * Null rather than a number, so an untouched dialog sends no `window_s` at
   * all and the board decides. Hard-coding 30 here would be this page having
   * an opinion about a default the daemon publishes.
   */
  const [window_s, setWindow] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  /**
   * What the board refused the last apply for, when it was one of the two LACP
   * refusals the page can explain. Cleared by anything that could change the
   * answer: leaving LACP, cancelling, applying.
   */
  const [refused, setRefused] = useState<"hand_written" | "bond_exists" | null>(
    null
  );
  /** The checkbox: the person agrees to replace a hand-written network file. */
  const [replaceHandWritten, setReplaceHandWritten] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const pending = state.data?.pending ?? null;
  useEffect(() => {
    if (pending === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [pending]);

  // Until somebody edits something, the table follows the board. Derived
  // rather than copied into state on arrival, so a card nobody has touched
  // never shows a configuration the board has moved on from.
  const running = state.data?.running ?? null;
  const draft = useMemo(
    () => edited ?? (running ? draftFrom(running) : null),
    [edited, running]
  );

  const proposed = draft ? documentFrom(draft) : null;
  const settled = useDebounced(proposed ? JSON.stringify(proposed) : null, 400);
  const edits = edited !== null;
  // Nothing is asked of the board until something has been changed: the
  // running configuration is one the board is already living with.
  const verdict = useSwitchValidationQuery(
    edits && settled !== null ? (JSON.parse(settled) as SwitchDocument) : null
  );

  const ports = portsQuery.data;
  const unprobed = ports?.some((port) => !port.present) ?? false;
  const empty = ports?.length === 0;

  // The board's own published range. Undefined only while the presets query
  // is in flight or on a daemon too old to have them -- in which case the
  // control is not rendered and there is nothing to bound.
  const limits = presets.data?.limits;

  const configurable =
    !state.isError && state.data != null && !presets.isError && presets.data;

  const bad = draft ? unparsed(draft) : new Set<string>();
  const refusal = verdict.data?.refusal?.reason ?? null;
  const warnings = verdict.data?.warnings ?? [];
  const warningsFor = (port: string) =>
    warnings.filter((w) => w.port === port).map((w) => w.reason);
  const generalWarnings = warnings
    .filter((w) => w.port === null)
    .map((w) => w.reason);

  // An out-of-range window is not sent. Apply stays disabled until the
  // value is inside the range the board published.
  const windowOk = windowInRange(window_s, limits);

  // Asked and not yet answered: the board said it would replace a file written
  // by hand, and nothing is sent until the box is ticked.
  const awaitingConsent =
    refused === "hand_written" &&
    isLag(proposed?.second_uplink) &&
    !replaceHandWritten;

  const canApply =
    proposed !== null &&
    edits &&
    refusal === null &&
    verdict.isSuccess &&
    pending === null &&
    !awaitingConsent &&
    windowOk &&
    !apply.isPending;

  const stopEditing = () => {
    setEditing(false);
    setEdited(null);
    setPreset(null);
    setRefused(null);
    setReplaceHandWritten(false);
    // The window is edited only inside the confirm dialog. Leaving an
    // out-of-range value here would disable Apply after that dialog closes,
    // with no field left on the card to correct it.
    setWindow(null);
  };

  // LACP is offered only on a board that has shown it can do it; see
  // `supportsLag`. A board running it already is shown the control too, so
  // that it can be turned off.
  const lagAvailable = supportsLag(running, presets.data?.presets);
  const backupAvailable =
    running?.second_uplink === "active-backup" ||
    presets.data?.presets.some(
      (item) => item.document.second_uplink === "active-backup"
    );

  const send = (): boolean => {
    if (!proposed) return false;
    // The daemon flattens the proposal, so `window_s` rides alongside the
    // document's own fields -- proved against bmc-2 before this was written.
    // Both bond modes require consent to replace the
    // board's hand-written network file. An out-of-range window is skipped, the
    // same rule as Apply, and the typed value is not clamped into range.
    const body = applyBodyToSend(
      proposed,
      window_s,
      replaceHandWritten && isLag(proposed.second_uplink),
      limits
    );
    if (body === null) return false;
    setRefused(null);
    apply.mutate(body, {
      onSuccess: () => {
        stopEditing();
        toast({
          title: t("switchConfig.applied"),
          description: t("switchConfig.appliedNote"),
        });
      },
      onError: (e: Error) => {
        // Two refusals have a place on the card, because one of them has a
        // question in it. Anything else is the query client's toast with the
        // board's words (the hook's `shownInPlace` keeps these two out of it).
        const answer = classifyApply(e);
        if (answer.kind !== "other") setRefused(answer.kind);
      },
    });
    return true;
  };

  const remaining = remainingSeconds(pending, now);

  const vlans = proposed ? vlansOf(proposed) : [];

  // Everything the board or the parser has to say about the draft, in one
  // place under the table rather than a line each.
  const blocking = [
    ...(bad.size > 0 ? [t("switchConfig.notNumbers")] : []),
    ...(refusal ? [refusal] : []),
  ];
  const notes = [
    ...generalWarnings,
    ...(verdict.isError && edits
      ? [
          verdict.error instanceof ValidationRefused &&
          verdict.error.reason !== null
            ? t("switchConfig.refusedQuestion", {
                reason: verdict.error.reason,
              })
            : t("switchConfig.cannotCheck"),
        ]
      : []),
  ];

  const presetItems = [
    { value: null, label: t("switchConfig.presetPlaceholder") },
    ...(presets.data?.presets ?? []).map((p) => ({
      value: p.name,
      label: p.name,
    })),
  ];

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {portsQuery.isError && (
        <p className="text-sm text-muted-foreground">
          {t("network.switchPortsUnavailable")}
        </p>
      )}

      {(unprobed || empty) && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>{t("network.switchNotProbed")}</AlertTitle>
          <AlertDescription>
            {empty
              ? t("network.switchNoPorts")
              : t("network.switchNotProbedDescription")}
          </AlertDescription>
        </Alert>
      )}

      {/* A change that has been applied and not yet kept. The one urgent
          thing on this page, so it comes above everything it is about. */}
      {pending && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>{t("switchConfig.pendingTitle")}</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <p>
              {remaining === null
                ? t("switchConfig.waitingForUplink")
                : t("switchConfig.countdown", { seconds: remaining })}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={confirm.isPending}
                onClick={() =>
                  confirm.mutate(pending.token, {
                    onSuccess: () =>
                      toast({ title: t("switchConfig.confirmed") }),
                  })
                }
              >
                {t("switchConfig.confirm")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={revert.isPending}
                onClick={() => revert.mutate()}
              >
                {t("switchConfig.revertNow")}
              </Button>
            </div>
            {/* The sentence the daemon says when it refuses a confirmation
                from the board's own shell, said here first. */}
            <p className="text-xs text-muted-foreground">
              {t("switchConfig.confirmFromHere")}
            </p>
          </AlertDescription>
        </Alert>
      )}

      {!pending && state.data?.last_revert?.reason === "not_confirmed" && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertDescription>
            {t("switchConfig.wasReverted", {
              at: new Date(
                epochMillis(state.data.last_revert.at) ?? 0
              ).toLocaleTimeString(),
            })}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("switchConfig.title")}</CardTitle>
          {draft && (
            <CardDescription className="max-sm:col-span-2">
              {draft.filtering
                ? t("switchConfig.filteringOnNote")
                : t("switchConfig.oneNetwork")}
            </CardDescription>
          )}
          {draft && (
            // Under the title on a phone: beside it, the badges and Edit
            // squeezed the description into a column a word wide.
            <CardAction className="flex flex-wrap items-center justify-end gap-2 max-sm:col-span-2 max-sm:col-start-1 max-sm:row-span-1 max-sm:row-start-3 max-sm:mt-2 max-sm:justify-self-start">
              {/* The two settings as state, in view mode: the switches
                themselves only appear once there is something to change. */}
              {!editing && (
                <>
                  <Badge variant={draft.filtering ? "secondary" : "outline"}>
                    {draft.filtering
                      ? t("switchConfig.badgeFilteringOn")
                      : t("switchConfig.badgeFilteringOff")}
                  </Badge>
                  <Badge variant={draft.stp ? "secondary" : "outline"}>
                    {draft.stp
                      ? t("switchConfig.badgeStpOn")
                      : t("switchConfig.badgeStpOff")}
                  </Badge>
                  {isLag(draft.second_uplink) && (
                    <Badge variant="secondary">
                      {t(
                        draft?.second_uplink === "active-backup"
                          ? "metrics.backup"
                          : "switchConfig.badgeLagOn"
                      )}
                    </Badge>
                  )}
                </>
              )}
              {configurable && !editing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pending !== null}
                  title={
                    pending !== null ? t("switchConfig.oneAtATime") : undefined
                  }
                  onClick={() => setEditing(true)}
                  data-testid="switch-edit"
                >
                  <PencilIcon data-icon="inline-start" />
                  {t("switchConfig.edit")}
                </Button>
              )}
            </CardAction>
          )}
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {draft && editing && configurable && (
            <>
              {/* Presets fill the table below. They are starting points, not
                  modes: changing a cell afterwards is simply editing. The
                  board expands them, never this page. */}
              <Select
                items={presetItems}
                value={preset}
                onValueChange={(value) => {
                  const chosen = presets.data?.presets.find(
                    (p) => p.name === value
                  );
                  if (!chosen) return;
                  setPreset(chosen.name);
                  setRefused(null);
                  setReplaceHandWritten(false);
                  setEdited({
                    ...draftFrom(chosen.document),
                    linkSpeeds: draft.linkSpeeds,
                  });
                }}
              >
                <SelectTrigger
                  aria-label={t("switchConfig.startFrom")}
                  className="w-56"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {presets.data?.presets.map((p) => (
                      <SelectItem key={p.name} value={p.name} title={p.summary}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <div className="flex flex-col gap-3">
                {/* Independent uplinks or a bond. The board expands presets; this only
                    moves the uplink face between ge0/ge1 and bond0. */}
                {backupAvailable ? (
                  <Field>
                    <FieldLabel htmlFor="switch-uplink-mode">
                      {t("metrics.bond")}
                    </FieldLabel>
                    <select
                      id="switch-uplink-mode"
                      className="w-fit rounded-md border bg-background p-2 text-sm"
                      value={
                        isLag(draft.second_uplink)
                          ? draft.second_uplink
                          : "independent"
                      }
                      onChange={(event) => {
                        const mode = event.target.value;
                        setPreset(null);
                        setRefused(null);
                        setReplaceHandWritten(false);
                        if (mode === "independent")
                          setEdited(withoutLag(draft));
                        else if (mode === "lag" || mode === "active-backup")
                          setEdited(withLag(draft, mode));
                      }}
                    >
                      <option value="independent">
                        {t("metrics.independent")}
                      </option>
                      <option value="lag">LACP</option>
                      <option value="active-backup">
                        {t("metrics.backup")}
                      </option>
                    </select>
                    {isLag(draft.second_uplink) && (
                      <p className="text-sm text-muted-foreground">
                        {t(
                          draft.second_uplink === "active-backup"
                            ? "switchConfig.backupHint"
                            : "switchConfig.lacp"
                        )}
                      </p>
                    )}
                  </Field>
                ) : (
                  lagAvailable && (
                    <Toggle
                      id="switch-lacp"
                      label={t("switchConfig.lacpShort")}
                      description={t("switchConfig.lacp")}
                      checked={isLag(draft.second_uplink)}
                      onChange={(checked) => {
                        setPreset(null);
                        if (!checked) {
                          setRefused(null);
                          setReplaceHandWritten(false);
                        }
                        setEdited(checked ? withLag(draft) : withoutLag(draft));
                      }}
                    />
                  )
                )}
                <Toggle
                  id="switch-filtering"
                  label={t("switchConfig.filteringShort")}
                  description={t("switchConfig.filtering")}
                  checked={draft.filtering}
                  onChange={(checked) =>
                    setEdited({ ...draft, filtering: checked })
                  }
                />
                <Toggle
                  id="switch-stp"
                  label={t("switchConfig.stpShort")}
                  description={
                    isLag(draft.second_uplink)
                      ? t("switchConfig.spanningTreeLag")
                      : t("switchConfig.spanningTree")
                  }
                  checked={draft.stp}
                  disabled={isLag(draft.second_uplink)}
                  onChange={(checked) => setEdited({ ...draft, stp: checked })}
                />
              </div>
            </>
          )}

          <SwitchTable
            ports={ports}
            linkSpeedSettings={state.data?.link_speed_settings}
            draft={draft ?? undefined}
            onChange={editing && configurable ? setEdited : undefined}
            warningsFor={editing && configurable ? warningsFor : () => []}
            bad={editing && configurable ? bad : new Set()}
          />

          {draft && editing && configurable && (
            <>
              {/* A word beside a number, so that a layout is still legible to
                  whoever opens this board next year. The board carries these
                  and never acts on them. */}
              {draft.filtering && vlans.length > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="text-sm font-medium">
                    {t("switchConfig.names")}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {vlans.map((v) => (
                      <div key={v} className="w-40">
                        <TextField
                          name={`vlan-name-${v}`}
                          label={t("switchConfig.vlanNumber", { vid: v })}
                          value={draft.names[String(v)] ?? ""}
                          placeholder={t("switchConfig.unnamed")}
                          onChange={(e) =>
                            setEdited({
                              ...draft,
                              names: {
                                ...draft.names,
                                [String(v)]: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* The board would have to rewrite its network file for LACP and
                  the file was written by hand. The page does not decide that
                  for anyone: it says so and waits for the tick. */}
              {refused === "hand_written" && isLag(draft.second_uplink) && (
                <Alert variant="warning" data-testid="switch-hand-written">
                  <TriangleAlert />
                  <AlertDescription className="flex flex-col gap-3">
                    <p>
                      {t("switchConfig.handWritten", {
                        mode:
                          draft.second_uplink === "active-backup"
                            ? t("metrics.backup")
                            : "LACP",
                      })}
                    </p>
                    <Field orientation="horizontal" className="items-center">
                      <Checkbox
                        id="switch-replace-hand-written"
                        checked={replaceHandWritten}
                        onCheckedChange={(checked) =>
                          setReplaceHandWritten(checked)
                        }
                      />
                      <FieldLabel
                        htmlFor="switch-replace-hand-written"
                        className="font-normal"
                      >
                        {t("switchConfig.replaceHandWritten")}
                      </FieldLabel>
                    </Field>
                  </AlertDescription>
                </Alert>
              )}

              {refused === "bond_exists" && (
                <Alert variant="destructive" data-testid="switch-bond-exists">
                  <TriangleAlert />
                  <AlertDescription>
                    {t("switchConfig.bondExists")}
                  </AlertDescription>
                </Alert>
              )}

              {(blocking.length > 0 || notes.length > 0) && (
                <Alert
                  variant={blocking.length > 0 ? "destructive" : "warning"}
                >
                  <TriangleAlert />
                  <AlertDescription className="flex flex-col gap-1">
                    {[...blocking, ...notes].map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}
        </CardContent>

        {draft && editing && configurable && (
          <CardFooter className="justify-end gap-2 border-t py-3">
            <Button type="button" variant="outline" onClick={stopEditing}>
              {t("ui.cancel")}
            </Button>
            <Button
              type="button"
              disabled={!canApply}
              onClick={() => setConfirming(true)}
            >
              {t("switchConfig.apply")}
            </Button>
          </CardFooter>
        )}
      </Card>

      <ConfirmationModal
        isOpen={confirming}
        onClose={() => {
          setConfirming(false);
          // Dismissing is not Cancel on the card, so this is the clear
          // stopEditing does: an out-of-range window must not stick and
          // leave Apply disabled.
          setWindow(null);
        }}
        onConfirm={() => {
          if (!send()) return;
          setConfirming(false);
        }}
        title={t("switchConfig.apply")}
        message={
          <div className="flex flex-col gap-4">
            <p>
              {t("switchConfig.applyWarning", {
                seconds:
                  window_s ??
                  limits?.window_default_s ??
                  state.data?.default_window_s ??
                  30,
              })}
            </p>
            {/* Bounded by what the board says it accepts -- never by a
                number written here. Thirty seconds is enough to watch a
                preset take effect and short for a layout made by hand. */}
            {limits && (
              <label className="flex flex-wrap items-center gap-2 text-sm text-foreground">
                {t("switchConfig.windowLabel")}
                <Input
                  type="number"
                  className="h-7 w-20"
                  min={limits.window_min_s}
                  max={limits.window_max_s}
                  step={5}
                  value={window_s ?? limits.window_default_s}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setWindow(Number.isFinite(next) ? next : null);
                  }}
                />
                <span className="whitespace-nowrap text-muted-foreground">
                  {t("switchConfig.windowRange", {
                    min: limits.window_min_s,
                    max: limits.window_max_s,
                  })}
                </span>
              </label>
            )}
          </div>
        }
      />
    </div>
  );
}
