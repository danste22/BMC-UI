import {
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import axios from "axios";
import { useEffect } from "react";

import { useAxiosWithAuth } from "./_core";
import { ACME_PATH, acmePollMs, acmeState } from "./acme.ts";
import { daemonReason } from "./bmcdMessage.ts";
import {
  nodesOnReboot,
  rebootAnswerStaleTime,
  type RebootNodes,
} from "./boardRevision";
import { sdCardPresent } from "./firmwarePage";
import {
  type APIResponse,
  guardedGet,
  legacyGet,
  requireDaemon,
} from "./legacy.ts";
import {
  OTLP_IDLE_POLL_MS,
  OTLP_PATH,
  OTLP_POLL_MS,
  otlpState,
} from "./otlp.ts";
import { type DaemonTime } from "./pendingChange.ts";
import {
  POLL_TIMEOUT_MS,
  SLOW_READ_TIMEOUT_MS,
  TRANSFER_POLL_TIMEOUT_MS,
} from "./requestTimeout.ts";
import type { components } from "./schema";
import { SSH_KEYS_PATH, sshKeyListing } from "./sshKeys.ts";
import { parseStorage } from "./storageView";
import { SYSLOG_PATH, syslogSettings } from "./syslog.ts";

export type { DaemonTime };
export { epochMillis } from "./pendingChange.ts";

/**
 * The daemon's own description of what it sends, generated from the OpenAPI
 * document that bmcd release publishes. Regenerate with `npm run api:refresh`
 * after moving the pin in `bmcd-release.txt`; CI fails if the committed file
 * and the pinned release disagree.
 *
 * Types only. The hooks below stay hand-written, because which endpoint uses
 * a suspense query and which must not is a decision with a reason behind it --
 * a suspense query that throws takes the whole route to its error component,
 * which is how one failed `about` used to blank the interface.
 */
type Schemas = components["schemas"];

interface USBTabResponse {
  bus_type: "Single bus" | "Usb hub";
  mode: "Host" | "Device" | "Flash";
  node: "Node 1" | "Node 2" | "Node 3" | "Node 4";
  route: "Bmc" | "AlternativePort";
}

type AboutTabResponse = Schemas["About"];

/**
 * What is waiting in the staging volume, as recorded by whatever put it there.
 *
 * Every field is optional because the note is written by something else --
 * `tpi-selfupdate`, or the daemon's upgrade worker -- and one written by an
 * older writer should degrade to "less is known", never to a wrong answer.
 * `version` is absent for an image whose filename does not follow the release
 * naming; `file` is what there is to show then.
 */
export type StagedImage = Schemas["StagedImage"];

/** One channel's answer from the board's own updater. */
export type UpdateChannel = Schemas["ChannelState"];

/**
 * Whether a newer firmware release exists.
 *
 * `error` is present when a channel could not be resolved -- usually a board
 * with no route out -- and may be present ALONGSIDE a channel when only one
 * of the two resolved. A missing channel is not the same as "no update".
 */
export type UpdateCheckResponse = Schemas["UpdateCheck"];

/** What one update channel resolves to. */
export type ChannelState = Schemas["ChannelState"];

/** Where the board looks for firmware. */
export type FirmwareSource = Schemas["FirmwareSource"];

export type FirmwareSources = Schemas["Sources"];

/**
 * How much is known about an image's integrity. Three genuinely different
 * things, which must not render alike: a checksum published by the release
 * and verified on download; TLS only, because the publisher ships none;
 * and a local file whose provenance is whatever put it there.
 */
export type FirmwareTrust = "verified" | "tls" | "unverified";

/**
 * How a candidate relates to what is running. `unknown` is not a failure --
 * a board running a locally built image has no version to order against, and
 * saying so beats inventing an order.
 */
export type FirmwareRelation = "current" | "newer" | "older" | "unknown";

export type FirmwareCandidate = Schemas["Candidate"];

export type FirmwareSourceCatalog = Schemas["SourceCatalog"];

export type FirmwareCatalog = Schemas["Catalog"];

export interface FlashStatus {
  Transferring?: {
    id: number;
    process_name: string;
    size: number;
    cancelled: boolean;
    bytes_written: number;
  };
  Done?: [{ secs: number; nanos: number }, number];
  Error?: string;
}

/**
 * One half of the board's A/B firmware layout, as `type=firmware_slots`
 * reports it.
 *
 * `version` is null whenever the version cannot be read rather than whenever
 * it is empty, and on the rollback slot that is the normal case: the volume
 * is not mounted, so nothing on the board can open the file that carries it.
 * The volume name and its size are what is left, and they are what gets
 * rendered -- a guessed version on the slot a rollback would land on is the
 * one number in this panel that must never be invented.
 */
export type FirmwareSlot = Schemas["Slot"];

/**
 * The verdict the board's boot-time health gate reached the last time it
 * promoted a slot: when it ran, and what it decided.
 *
 * `timestamp` arrives as the board's own `date(1)` output rather than as
 * ISO 8601, so it is rendered verbatim. Handing that string to `new Date()`
 * would print "Invalid Date" on any engine that parses it differently, and
 * the board's own words are more use here than a reformatting of them.
 */
export type FirmwarePromotion = Schemas["Promotion"];

/** What the daemon sends. Every key is allowed to be missing. */
interface FirmwareSlotsWire {
  running?: FirmwareSlot | null;
  rollback?: FirmwareSlot | null;
  update_staged?: boolean | null;
  nextboot?: string | null;
  present?: boolean | null;
  last_promotion?: FirmwarePromotion | null;
  staged?: StagedImage | null;
}

/**
 * The A/B firmware state, normalised so every field is answerable.
 *
 * `update_staged` is a three-valued field on purpose. True means the next
 * reboot switches slots; false means it does not; **null means the boot
 * environment could not be read**, which is not the same claim and must not
 * be drawn as "no". A panel that renders a failed read as a reassuring "no"
 * is how a board reboots into firmware nobody expected.
 */
export interface FirmwareSlotsResponse {
  running: FirmwareSlot | null;
  rollback: FirmwareSlot | null;
  update_staged: boolean | null;
  nextboot: string | null;
  present: boolean;
  last_promotion: FirmwarePromotion | null;
  /**
   * Which image is staged, when whatever staged it left a note. `null` with
   * `update_staged` true means an image is pending that was armed by
   * something which writes no note -- not that nothing is pending.
   */
  staged: StagedImage | null;
}

type InfoTabResponse = Schemas["BoardInfo"];

/**
 * One port of the on-board switch, as `type=network` reports it.
 *
 * `node1`..`node4` carry a compute module each; `ge0`/`ge1` are the uplinks.
 * `present` is the switch driver's own answer to "did I probe this port": it
 * is false when the driver never came up, which is a different and much worse
 * condition than a port that probed and has no link.
 */
export type SwitchPort = Schemas["SwitchPort"];

interface NetworkTabResponse {
  ports: SwitchPort[];
}

type CoolingDevice = Schemas["CoolingDevice"];

/**
 * One thermal sensor, as `type=thermal` reports it.
 *
 * Until this week no Turing Pi 2 could measure its own temperature at all:
 * the SoC thermal sensor was missing from every device tree, so the fan ran
 * flat out with nothing to regulate against. `bmc-thermal` is that sensor,
 * now that it exists.
 *
 * `present` is the daemon's answer to "did the read succeed". It is false
 * when the zone is declared but unreadable, and `temperature_c` means
 * nothing in that case -- which is why it is checked before the number is
 * ever formatted. A board that cannot measure must not be shown as 0 degrees.
 */
/** A trip point: a temperature, and what crossing it means. */
export type ThermalTrip = Schemas["Trip"];

export type ThermalSensor = Schemas["ThermalSensor"];

/**
 * One cooling device as the kernel's thermal layer sees it.
 *
 * The same fan `type=cooling` exposes, reported the other way round: as the
 * discrete step the thermal governor has it at, out of the steps the device
 * tree declares. `type=cooling` reports the setpoint somebody wrote;
 * `cur_state` here is where the fan actually is, which on firmware carrying
 * a thermal cooling-map is whatever the governor last decided rather than
 * whatever was last written.
 *
 * `levels` is the board's own `cooling-levels` table, read out of the device
 * tree by the daemon and reported rather than assumed. It is what turns a
 * step into a duty cycle: `levels[cur_state] / max_level`. This interface
 * refused to print a percentage for as long as that table was not reported by
 * any endpoint, because the only way to have one was to hardcode a single
 * board's device tree and call it a measurement. Now it is measured.
 *
 * Null when the table could not be read. That is a real state on boards whose
 * device tree does not declare one, and the step alone is what gets shown --
 * never a duty computed from a guessed table.
 */
export type ThermalCooling = Schemas["Cooler"];

/**
 * Both lists are allowed to be empty, and empty is not an error: it is the
 * correct answer from any board or firmware that predates the thermal
 * sensor. It means "cannot measure", which the interface has to render as
 * unavailable rather than as a reading of zero.
 */
export type ThermalResponse = Schemas["Thermal"];

/**
 * The kernel load average, as `type=health` reports it.
 *
 * `present` is the daemon's answer to "could I read /proc/loadavg", not a
 * claim about the numbers. A board that could not read it must not render as
 * an idle one.
 */
export type HealthLoad = Schemas["Load"];

/**
 * The BMC's own RAM.
 *
 * This board has 116 MB of it in total, and that is not a decoration: a
 * firmware upload has already failed on this machine for want of memory,
 * while every page of this interface said the board was fine. `available` is
 * the kernel's own estimate of what a new allocation could actually get, so
 * `total - available` is what is in use and not reclaimable, and that is the
 * number the bar draws. `free` is the smaller, less useful figure and is
 * shown beside it rather than instead of it.
 */
export type HealthMemory = Schemas["Memory"];

/**
 * The NAND the firmware lives on, in the eraseblocks UBI counts it in.
 *
 * On a board that is reflashed often this is the number that runs out. Bad
 * eraseblocks are the ones that never come back; reserved ones are the pool
 * held aside to replace them.
 */
export type HealthNand = Schemas["Nand"];

/** One real-time clock device the board carries. */
export type HealthRtc = Schemas["Rtc"];

/**
 * The board's clock, and what is keeping it.
 *
 * `synchronised` is three-valued. True and false are chrony's answer; **null
 * means chrony could not be reached**, which is a different fact and must not
 * be drawn as "not synchronised" -- one says the clock is wrong, the other
 * says nobody knows.
 *
 * `offset_seconds` arrives from serde in exponent form for small values; see
 * `offsetReading` in `src/lib/format.ts`.
 */
export type HealthClock = Schemas["Clock"];

/** What the daemon sends. Every key, and every sub-key, may be missing. */
interface HealthWire {
  uptime_seconds?: number | null;
  load?: HealthLoad | null;
  memory?: HealthMemory | null;
  nand?: HealthNand | null;
  clock?: (Partial<HealthClock> & { rtc?: HealthRtc[] | null }) | null;
}

/**
 * Board health, normalised so every section is answerable.
 *
 * A null section means the daemon did not report it at all, which is not the
 * same as a section that reported `present: false` -- the first is an older
 * daemon, the second is a board that tried and could not read. Both render as
 * words rather than as zeroes.
 */
export interface HealthResponse {
  uptime_seconds: number | null;
  load: HealthLoad | null;
  memory: HealthMemory | null;
  nand: HealthNand | null;
  clock: HealthClock | null;
}

export interface NodeInfoResponse {
  module_name: string | null;
  name: string | null;
  power_on_time: number | null;
  /** The node's stored console speed; `null` until one has been set. */
  uart_baud: number | null;
}

export function useUSBTabData() {
  const api = useAxiosWithAuth();

  return useSuspenseQuery({
    queryKey: ["usbTabData"],
    queryFn: async () => {
      return (await legacyGet<USBTabResponse[]>(api, "usb"))[0];
    },
  });
}

/**
 * The upgrade candidate. Its own query, so a slow or failing check never
 * holds up the firmware page: the slot panel renders from `firmware_slots`
 * regardless of what this does.
 */
export function useFirmwareSourcesQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["firmwareSources"],
    queryFn: async () => {
      return legacyGet<FirmwareSources>(api, "firmware_sources");
    },
    retry: false,
  });
}

/**
 * What every enabled source offers.
 *
 * Not polled: each refresh spends GitHub's unauthenticated budget, and the
 * daemon caches for half an hour anyway. `refresh` is what the "check now"
 * control passes, because a page that can only report what it thought half an
 * hour ago cannot confirm a release published since.
 */
export function useFirmwareAvailableQuery() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["firmwareAvailable"],
    queryFn: async () => {
      return legacyGet<FirmwareCatalog>(api, "firmware_available", undefined, {
        timeout: SLOW_READ_TIMEOUT_MS,
      });
    },
    refetchInterval: false,
    retry: false,
  });

  /**
   * What "check now" calls.
   *
   * `refetch()` alone replays the query above, which sends no `refresh` and so
   * gets the daemon's cached answer back -- the one control whose purpose is
   * to bypass that cache was the one control that did not.
   *
   * The daemon returns at once and refreshes behind itself (bmcd 2.11.0), so
   * this resolves quickly and the answer arrives in a later poll. While
   * `catalog.refreshing` is set the page polls every two seconds to pick it
   * up, and stops when it clears.
   */
  const checkNow = async () => {
    queryClient.setQueryData(
      ["firmwareAvailable"],
      await legacyGet<FirmwareCatalog>(
        api,
        "firmware_available",
        { refresh: 1 },
        { timeout: SLOW_READ_TIMEOUT_MS }
      )
    );
  };

  return { ...query, checkNow };
}

export function useUpdateCheckQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["updateCheck"],
    queryFn: async () => {
      return legacyGet<UpdateCheckResponse>(api, "update_check", undefined, {
        timeout: SLOW_READ_TIMEOUT_MS,
      });
    },
    // The daemon caches this for an hour; asking more often only spends the
    // board's cores. Never retried: a board with no route out answers the
    // same way in ten seconds, and it reports the reason in `error`.
    staleTime: 1000 * 60 * 30,
    refetchInterval: false,
    retry: false,
  });
}

export function useAboutTabData() {
  const api = useAxiosWithAuth();

  return useSuspenseQuery({
    queryKey: ["aboutTabData"],
    staleTime: 1000 * 60 * 60, // Valid for 1 hour
    queryFn: async () => {
      const result = await legacyGet<AboutTabResponse>(api, "about");
      return {
        ...result,
        buildtime: new Date(result.buildtime),
      };
    },
  });
}

export function useInfoTabData() {
  const api = useAxiosWithAuth();

  return useSuspenseQuery({
    queryKey: ["infoTabData"],
    queryFn: async () => {
      return legacyGet<InfoTabResponse>(api, "info");
    },
  });
}

/**
 * Whether the board has an SD card, for the dialogs that must choose between
 * writing to it and not.
 *
 * Reads the same `type=info` document as the Info tab, under its key, but as a
 * plain query: this is asked from a dialog on another tab, and an unreadable
 * answer must come back as "could not be told" (`null`), not take the route to
 * its error component. See `sdCardPresent` for what the answer is made of and
 * why it is a hint.
 */
export function useSdCardPresenceQuery(enabled = true) {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["infoTabData"],
    enabled,
    queryFn: async () => {
      return legacyGet<InfoTabResponse>(api, "info");
    },
    select: (info) => sdCardPresent(info.storage),
    retry: false,
  });
}

async function fetchNodeInfo(api: ReturnType<typeof useAxiosWithAuth>) {
  return legacyGet<NodeInfoResponse[]>(api, "node_info");
}

export function useNodesTabData() {
  const api = useAxiosWithAuth();

  return useSuspenseQuery({
    queryKey: ["nodesTabData"],
    queryFn: () => fetchNodeInfo(api),
  });
}

/**
 * The same node information for a page that can do without it: the Console
 * shows each node's speed beside its picker, and a board that does not answer
 * this must not take the terminal down with it.
 */
export function useNodeInfoQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["nodesTabData"],
    queryFn: () => fetchNodeInfo(api),
    retry: false,
  });
}

export function useFlashStatusQuery(enabled: boolean) {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["flashStatus"],
    staleTime: 1000, // Valid for 1 second
    queryFn: async () => {
      const response = await api.get<FlashStatus>("/bmc", {
        params: {
          opt: "get",
          type: "flash",
        },
        timeout: TRANSFER_POLL_TIMEOUT_MS,
      });
      return response.data;
    },
    refetchInterval: 1000, // Refetch every 1 second
    enabled, // Enable/disable the query based on the provided boolean value
  });
}

export function useFirmwareStatusQuery(enabled: boolean) {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["firmwareStatus"],
    staleTime: 1000, // Valid for 1 second
    queryFn: async () => {
      const response = await api.get<FlashStatus>("/bmc", {
        params: {
          opt: "get",
          type: "firmware",
        },
        timeout: TRANSFER_POLL_TIMEOUT_MS,
      });
      return response.data;
    },
    refetchInterval: 1000, // Refetch every 1 second
    enabled, // Enable/disable the query based on the provided boolean value
  });
}

/**
 * Which firmware slot is running, and what a rollback would land on.
 *
 * `type=firmware_slots` is new in our bmcd fork, so this is a plain
 * `useQuery` for the reason the switch and thermal panels are: a suspense
 * query that throws takes the whole route to its error component, and on this
 * route that would mean losing the upload form -- the one control the page
 * exists for -- because a status panel could not be filled in.
 *
 * Polled at ten seconds rather than the five the Info page uses. Slot state
 * moves at the pace of a flash or a reboot, not of a fan, and the one
 * transition worth catching from this page is `update_staged` turning true
 * once an upload finishes writing. Ten seconds catches that well inside the
 * time it takes to read the panel, on a board with 116 MB of RAM that is
 * being asked to write firmware at the same moment.
 *
 * Missing keys are normalised rather than trusted. `present` in particular
 * falls back to the evidence -- a running slot is what an A/B layout looks
 * like -- because the panel must neither invent slots nor hide ones the
 * daemon actually sent.
 */
export function useFirmwareSlotsQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["firmwareSlots"],
    queryFn: async () => {
      const result = await legacyGet<FirmwareSlotsWire>(
        api,
        "firmware_slots",
        undefined,
        { timeout: POLL_TIMEOUT_MS }
      );
      return {
        running: result.running ?? null,
        rollback: result.rollback ?? null,
        update_staged: result.update_staged ?? null,
        nextboot: result.nextboot ?? null,
        present: result.present ?? Boolean(result.running),
        last_promotion: result.last_promotion ?? null,
        staged: result.staged ?? null,
      } satisfies FirmwareSlotsResponse;
    },
    // Stop polling once it has failed: an older daemon answers the same way
    // in ten seconds' time, and a panel reporting its own absence has no
    // reason to keep asking.
    refetchInterval: (query) => (query.state.error ? false : 10000),
    retry: false,
  });
}

export function useCoolingDevicesQuery() {
  const api = useAxiosWithAuth();

  return useSuspenseQuery({
    queryKey: ["coolingDevices"],
    queryFn: async () => {
      return legacyGet<CoolingDevice[]>(api, "cooling");
    },
  });
}

/**
 * Board temperature and the cooling devices the kernel drives from it.
 *
 * `useQuery`, not `useSuspenseQuery`, for the same reason the switch panel
 * is one: `type=thermal` exists only in our bmcd fork, and a suspense query
 * that throws takes the whole Info route to its `errorComponent` -- storage,
 * board health and the reboot buttons vanishing because a temperature was
 * unavailable. The card degrades to one line of prose instead.
 *
 * Polled at five seconds, because a temperature read once when the tab was
 * opened is not a temperature. It is also what makes the fan's step honest:
 * the kernel governor re-asserts the fan from the temperature on its own
 * schedule, so a manual setting is undone within seconds, and a card that
 * only read the fan at mount would show the setting rather than the fan.
 *
 * Missing lists are normalised to empty ones. A daemon that answers this
 * endpoint at all is ours, but "answers it" and "sends both keys" are
 * different promises, and `undefined.length` is not a useful failure.
 */
/**
 * `intervalMs` because two cards read this and they do not deserve the same
 * cadence. The fan card is a control surface and wants five seconds; Board
 * Health shows the same sensor as one reading among six, on the tab this
 * interface opens on, and a five-second poll there is a cost the board pays
 * for every page left open.
 */
export function useThermalQuery(intervalMs = 5000) {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["thermal", intervalMs],
    queryFn: async () => {
      const result = await legacyGet<ThermalResponse>(
        api,
        "thermal",
        undefined,
        { timeout: POLL_TIMEOUT_MS }
      );
      return {
        sensors: result.sensors ?? [],
        // The levels table is normalised the same way the lists are: a daemon
        // that answers this endpoint at all is ours, but "answers it" and
        // "reports a cooling-levels table" are different promises, and an
        // undefined that reaches the duty arithmetic is how a percentage gets
        // invented.
        cooling: (result.cooling ?? []).map((fan) => ({
          ...fan,
          levels: fan.levels ?? null,
          max_level: fan.max_level ?? null,
        })),
      };
    },
    // Stop polling once it has failed: an older daemon answers the same way
    // in five seconds' time, and a card reporting its own absence has no
    // reason to keep asking.
    refetchInterval: (query) => (query.state.error ? false : intervalMs),
    retry: false,
  });
}

/**
 * How the BMC itself is doing: uptime, load, memory, NAND and the clock.
 *
 * `type=health` is new in our bmcd fork, so this is a plain `useQuery` for
 * the reason the switch and thermal panels are: a suspense query that throws
 * takes the whole Info route to its error component, and losing storage, the
 * fan and the reboot buttons because a load average was unavailable is a bad
 * trade. Five seconds, the same cadence as the two panels beside it, so the
 * page has one tick rather than three.
 *
 * Each section is normalised to null when absent, and the clock is rebuilt
 * field by field because it is the one section whose sub-keys carry meaning
 * when missing: `synchronised` has to stay three-valued through this, and
 * `rtc` has to become an empty list rather than an undefined one.
 */
export function useHealthQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const result = await legacyGet<HealthWire>(api, "health", undefined, {
        timeout: POLL_TIMEOUT_MS,
      });
      const clock = result.clock;
      return {
        uptime_seconds: result.uptime_seconds ?? null,
        load: result.load ?? null,
        memory: result.memory ?? null,
        nand: result.nand ?? null,
        clock: clock
          ? {
              synchronised: clock.synchronised ?? null,
              source: clock.source ?? null,
              stratum: clock.stratum ?? null,
              offset_seconds: clock.offset_seconds ?? null,
              measured_by: clock.measured_by ?? null,
              rtc: clock.rtc ?? [],
            }
          : null,
      } satisfies HealthResponse;
    },
    // Stop polling once it has failed, as the panels beside it do: an older
    // daemon answers the same way in five seconds' time.
    refetchInterval: (query) => (query.state.error ? false : 5000),
    retry: false,
  });
}

/**
 * Switch port state.
 *
 * `useQuery`, not `useSuspenseQuery` like the rest of this file, on purpose.
 * `type=network` is new in our bmcd fork, so an older daemon answers it with
 * an error -- and a suspense query that throws takes the whole Network route
 * to its `errorComponent`, losing the BMC's own addresses and the Reset
 * Network button along with the panel. A panel that reports its own absence
 * is worth more than one that takes the page down with it.
 *
 * Polled, unlike the other queries in this file, because link state is the
 * point: a panel showing an uplink that came back three minutes ago as still
 * down is worse than no panel. Five seconds is slow enough to be free on a
 * BMC and fast enough that a cable pull is visible before you reach for the
 * page.
 *
 * The Nodes page reads this same cached query for its per-node link state,
 * which is why the key stays `switchPorts` rather than being named after
 * either page.
 */
/**
 * What is on the SD card, and which of it could be written to a module.
 *
 * The daemon decides both: `flashable` and `reason` come from it, not from a
 * filename check here. An interface that guessed would disagree with the
 * daemon the moment either changed, and the disagreement would show up as a
 * flash that refuses after the operator already pressed the button.
 */
export type SdCardEntry = Schemas["SdCardEntry"];

/** Capacity and use, from `statvfs` on the mount point. */
export type SdCardUsage = Schemas["SdCard"];

export function useSdCardQuery(enabled = true) {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["sdCard"],
    enabled,
    queryFn: async () => {
      // An ARRAY of one, not an object: the document says `minItems: 1,
      // maxItems: 1` and the board agrees. Reading it as an object gives an
      // undefined `free`, which reaches `filesize` and throws "Invalid
      // number" -- a blank tab with the cause three layers away.
      return (await legacyGet<SdCardUsage[]>(api, "sdcard"))[0];
    },
    // No polling. A card's capacity does not move while you look at it, and
    // this board has 116 MB of RAM -- every interval here is a cost it pays
    // for as long as the tab is open.
    retry: false,
  });
}

/**
 * The listing, fetched only while the picker is open.
 *
 * `enabled` rather than an always-on query: reading a directory tree off an
 * SD card is the most expensive thing on this tab, and nobody is looking at
 * it until they open the picker.
 */
export function useSdCardFilesQuery(enabled: boolean) {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["sdCardFiles"],
    enabled,
    queryFn: async () => {
      return legacyGet<SdCardEntry[]>(api, "sdcard_files");
    },
    // A daemon older than 2.34.0 has no such endpoint and will answer the
    // same way in five seconds. The picker says so rather than spinning.
    retry: false,
    staleTime: 10_000,
  });
}

export function useSwitchPortsQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["switchPorts"],
    queryFn: async () => {
      return (
        await legacyGet<NetworkTabResponse>(api, "network", undefined, {
          timeout: POLL_TIMEOUT_MS,
        })
      ).ports;
    },
    // Stop polling once it has failed: an older daemon will fail the same
    // way in five seconds' time, and a panel reporting its own absence has no
    // reason to keep asking a BMC that has already answered.
    refetchInterval: (query) => (query.state.error ? false : 5000),
    retry: false,
  });
}

export function useUSBNode1Query() {
  const api = useAxiosWithAuth();

  return useSuspenseQuery({
    queryKey: ["usbNode1"],
    queryFn: async () => {
      return legacyGet<boolean>(api, "usb_node1");
    },
  });
}

/**
 * The state of bmcd's UART reader task, per node.
 *
 * `Initialized` is a task that exists and has not started reading;
 * `Running` is one that is reading; `Stopped` is one that has ended. Typed
 * as a plain string rather than a union of those three, on purpose: nothing
 * checks the wire at runtime, and a daemon that grows a fourth state should
 * put that state on the screen rather than have it narrowed away into a
 * value the renderer believes is one of three.
 */
export type SerialReaderState = string;

/**
 * Whether the daemon is reading each node's UART.
 *
 * `POST`, not `GET`, and not because anything is being changed -- that is
 * simply the method bmcd exposes `/api/bmc/serial/status` under. It sits in
 * this file rather than `set.ts` because it reads.
 *
 * This says nothing about the modules. It reports the liveness of four
 * reader tasks inside bmcd: a node that is powered off, or booted and
 * silent, has a reader in exactly the same state as one mid-boot. It is
 * worth showing because a `Stopped` reader explains an empty terminal that
 * no amount of looking at the module would, and it must not be labelled as
 * module health.
 *
 * `useQuery`, like the other endpoints new in our bmcd fork, so a daemon
 * that does not have it degrades to one line of prose instead of taking the
 * route to its `errorComponent`. A non-array body is normalised away for the
 * same reason: an older daemon answering this path with something else must
 * not put `undefined` in a status cell.
 */
export function useSerialStatusQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["serialStatus"],
    queryFn: async () => {
      const response = await api.post<SerialReaderState[]>(
        "/bmc/serial/status",
        undefined,
        { timeout: POLL_TIMEOUT_MS }
      );
      return Array.isArray(response.data) ? response.data : [];
    },
    // Stop polling once it has failed: an older daemon answers the same way
    // in five seconds' time.
    refetchInterval: (query) => (query.state.error ? false : 5000),
    retry: false,
  });
}

/**
 * What the board calls itself: the live name, and the one that takes effect at
 * the next boot.
 *
 * Both, because they differ when someone has run `hostname` by hand, and a
 * page that shows only one cannot explain why the board answers to a name the
 * settings do not show.
 */
export type HostnameResponse = Schemas["Hostname"];

export function useHostnameQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["hostname"],
    queryFn: async () => {
      return legacyGet<HostnameResponse>(api, "hostname");
    },
    // Plain useQuery with retry off, like everything else this fork added: an
    // older bmcd that has no such endpoint must degrade to a missing card
    // rather than blanking the route.
    retry: false,
  });
}

/** The clock's state, as the generated `Clock` schema describes it. */
export type NtpClock = Schemas["Clock"];

export interface NtpResponse {
  servers: string[];
  /**
   * False on an image whose `chrony.conf` predates the `sourcedir` line. A
   * list saved on such a board is written and silently never read, so the card
   * says so rather than offering a setting that does nothing.
   */
  configurable: boolean;
  clock: NtpClock;
  /**
   * What chrony thinks of each source, from the daemon that carries it
   * (2.38.0 and later). Absent on an older daemon, and the card then says
   * only what `clock` says.
   */
  sources?: NtpSource[];
}

/**
 * One time source as chrony sees it; every field is chrony's own column.
 *
 * Stays local until the next `api:refresh`. The pinned schema's `Source` is
 * the firmware source (`id`, `kind`, `label`, `location`), not a chrony
 * source, so this cannot alias `Schemas["FirmwareSource"]`.
 */
export interface NtpSource {
  name: string;
  kind: string;
  state:
    | "selected"
    | "combined"
    | "excluded"
    | "unreachable"
    | "falseticker"
    | "too_variable"
    | "unresolved"
    | "unknown";
  stratum: number;
  poll_seconds: number;
  reach: number;
  last_rx_seconds: number | null;
  offset_seconds: number;
  configured: boolean;
}

export function useNtpQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["ntp"],
    queryFn: async () => {
      return legacyGet<NtpResponse>(api, "ntp", undefined, {
        timeout: POLL_TIMEOUT_MS,
      });
    },
    // The clock line underneath is live state, and a person who has just
    // pointed the board at a server wants to see it take within a poll.
    refetchInterval: (query) => (query.state.error ? false : 5000),
    retry: false,
  });
}

/**
 * Who may reach this board (bmcd 2.36.0).
 *
 * The generated schema already describes this object.
 * `identity_header.source` and `client_ca_pinned_in_config` are the two
 * fields that decide whether the interface may change anything: where
 * `config.yaml` spoke, the daemon refuses to overwrite it and the card has to
 * say so rather than offer a control that will be refused.
 *
 * `factory_password` stays on this local intersection until the next
 * `api:refresh`, after the daemon that documents it is released. It is not in
 * the pinned schema. Optional: a board on a daemon from before the gate
 * existed sends no such key, and `undefined` reads as "not a factory board" —
 * which is the right answer for it, because that daemon does not refuse
 * anything either.
 */
export type AccessState = Schemas["AccessState"] & {
  factory_password?: boolean;
};

/**
 * A 200 IS NOT ENOUGH HERE, and finding that out cost a broken Settings tab.
 *
 * bmcd serves the web interface from the same listener as the API and falls
 * back to `index.html` for anything it does not route. So a board on an older
 * daemon answers `GET /bmc/access` with **200 and a page of HTML**, not a 404
 * — `isError` stays false, `data` is a string, and the first property read
 * throws inside the component rather than at the fetch. Rendered through the
 * fleet that becomes "this tab could not be shown", which is the error a
 * rebooting board gives, for a board that is perfectly healthy and merely
 * older.
 *
 * So the shape is checked, not the status. Anything that is not the object
 * this release expects reads as "this daemon does not have the endpoint".
 */
function isAccessState(value: unknown): value is AccessState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  const actor = v.actor as Record<string, unknown> | undefined;
  const header = v.identity_header as Record<string, unknown> | undefined;
  return (
    typeof actor?.name === "string" &&
    typeof actor?.scheme === "string" &&
    typeof v.local_account === "string" &&
    typeof header?.name === "string"
  );
}

/**
 * The certificate this board serves over HTTPS.
 *
 * `source` is the field that matters most and reads as a detail: `self-signed`
 * means the board issued it and renews it 30 days before expiry, `installed`
 * means somebody put it there and renewal is now theirs. An expiry date means
 * something different for each.
 *
 * The generated schema leaves these fields optional, and so does this alias.
 */
export type TlsCertificate = Schemas["TlsCertificate"];

/**
 * The shape, not the status, for the reason spelled out above
 * `isAccessState`: an older daemon answers an unrouted path with 200 and the
 * index page, so `isError` stays false and `data` is a string of HTML.
 */
function isTlsCertificate(value: unknown): value is TlsCertificate {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.subject === "string" &&
    typeof v.issuer === "string" &&
    typeof v.not_after === "string" &&
    typeof v.source === "string" &&
    Array.isArray(v.names)
  );
}

/** One port's VLAN membership, as the daemon's document spells it. */
export type SwitchPortConfig = Schemas["PortConfig"];

/**
 * How ge0/ge1 relate. Absent on older daemons (treat as independent /
 * redundant). `lag` puts the uplink on bond0 and leaves ge0/ge1 as empty
 * slaves.
 */
export type SecondUplink = Schemas["SecondUplink"] | "active-backup";

/**
 * The whole switch, as one object. See the daemon's switch_document.
 *
 * Generated for everything the daemon always sends. `second_uplink` and
 * `names` stay optional here, because a daemon from before they existed sends
 * no such key, and the generated type marks them required (the daemon fills
 * them in on a document it reads, which is not what an older board does on the
 * way out).
 */
export type LinkSpeed = 10 | 100 | 1000;

export type SwitchDocument = Omit<
  Schemas["SwitchDocument"],
  "second_uplink" | "names"
> & {
  /**
   * Optional: a board on a daemon from before second_uplink existed sends no
   * such key. Independent uplinks are the historical default.
   */
  second_uplink?: SecondUplink;
  /**
   * What the operator calls each VLAN, keyed by its number as a string
   * because that is what JSON does to a map key.
   *
   * Optional: a board on a daemon from before names existed sends no such
   * key, and the table simply shows numbers.
   */
  names?: Record<string, string>;
  link_speeds?: Record<string, LinkSpeed>;
};

export interface SwitchPending {
  token: string;
  document: SwitchDocument;
  applied_at: DaemonTime;
  window_s: number;
  /**
   * Null until the uplink carrying the BMC's VLAN forwards. While it is null
   * the window is NOT running, and the card says so rather than showing a
   * countdown that has not started.
   */
  counting_from: DaemonTime | null;
}

export interface SwitchState {
  running: SwitchDocument;
  confirmed: SwitchDocument | null;
  pending: SwitchPending | null;
  last_revert: {
    at: DaemonTime;
    reason: "not_confirmed" | "requested";
    document: SwitchDocument;
  } | null;
  default_window_s: number;
  link_speed_settings?: boolean;
}

export interface SwitchPreset {
  /**
   * List label, e.g. `flat-lag`. A label only: it is not a value the apply
   * request understands. The value to send, if a preset were ever sent rather
   * than its document, is `preset` below.
   */
  name: string;
  summary: string;
  /**
   * The request body that asks for this preset, e.g.
   * `{ preset: "flat", second_uplink: "lag" }`. This page sends the expanded
   * `document` instead, so nothing reads it today; it is typed so that nobody
   * starts sending `name`. Absent on a daemon from before LACP.
   */
  preset?: Schemas["SwitchPreset"];
  document: SwitchDocument;
  warnings: SwitchWarning[];
}

/** One thing worth saying about a port, short of refusing. */
export interface SwitchWarning {
  port: string | null;
  reason: string;
}

/**
 * What the board thinks of a document it has not been asked to apply.
 *
 * `refusal` null means it would apply this.
 */
export interface SwitchVerdict {
  document: SwitchDocument;
  refusal: { reason: string } | null;
  warnings: SwitchWarning[];
}

export interface SwitchPresets {
  limits: {
    vid_min: number;
    vid_max: number;
    window_default_s: number;
    window_min_s: number;
    window_max_s: number;
  };
  presets: SwitchPreset[];
}

/** The shape, not the status; see the note above `isAccessState`. */
function isSwitchState(value: unknown): value is SwitchState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  const running = v.running as Record<string, unknown> | undefined;
  return typeof running?.vlan_filtering === "boolean";
}

function isSwitchPresets(value: unknown): value is SwitchPresets {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v.presets) && typeof v.limits === "object";
}

export function useSwitchQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["switch"],
    queryFn: async () => {
      return guardedGet(
        api,
        "/bmc/network/switch",
        isSwitchState,
        "this daemon has no /bmc/network/switch endpoint",
        { timeout: POLL_TIMEOUT_MS }
      );
    },
    refetchInterval: (query) => {
      const error = query.state.error;
      if (!error) return 2000;
      // Changing the uplink PHY can briefly drop the management connection.
      // Keep reading through that interruption so a trial can be confirmed.
      if (
        axios.isAxiosError(error) &&
        (!error.response || [502, 503, 504].includes(error.response.status))
      ) {
        return 2000;
      }
      return false;
    },
    retry: false,
  });
}

export function useSwitchPresetsQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["switchPresets"],
    queryFn: async () => {
      return guardedGet(
        api,
        "/bmc/network/switch/presets",
        isSwitchPresets,
        "this daemon has no switch presets"
      );
    },
    // The board's own expansion of its presets does not change between
    // releases, so this is fetched once and kept.
    staleTime: Infinity,
    retry: false,
  });
}

function isSwitchVerdict(value: unknown): value is SwitchVerdict {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.document === "object" && Array.isArray(v.warnings);
}

/**
 * Ask the board what it thinks of a document, without applying it.
 *
 * A query rather than a mutation, although it is a POST, because that is what
 * it is: the same question about the same document has the same answer, and
 * keying on the document means an edit undone costs nothing to re-ask.
 *
 * **The client does not judge documents.** Every rule lives in the daemon and
 * is asked over the wire, even the obvious ones. A copy of the rules in here
 * would eventually disagree with the board, and the way that disagreement
 * surfaces is a lockout -- the editor greys out a button the board would have
 * accepted, or offers one it will refuse.
 *
 * `document` null disables the query: that is the editor saying a cell does
 * not parse yet, which is the one judgement it does make, and it is about
 * text rather than about switches.
 */
export function useSwitchValidationQuery(document: SwitchDocument | null) {
  const api = useAxiosWithAuth();
  const key = document === null ? "" : JSON.stringify(document);

  return useQuery({
    queryKey: ["switchValidate", key],
    enabled: document !== null,
    queryFn: async () => {
      let data: unknown;
      try {
        ({ data } = await api.post<unknown>(
          "/bmc/network/switch/validate",
          document
        ));
      } catch (error) {
        // Two different failures used to look the same on the page: a daemon
        // with no validate endpoint, and a daemon that HAS one and rejected
        // the question as malformed. The second one says why in the body,
        // and that sentence is the difference between "my board cannot do
        // this" and "the request was wrong" (BMC-Firmware#59: a reader took
        // the first reading, and it was the second).
        throw new ValidationRefused(reasonFrom(error));
      }
      return requireDaemon(
        data,
        isSwitchVerdict,
        "this daemon cannot check a switch document"
      );
    },
    // A verdict about a document cannot go stale: the document is the whole
    // input, and it is in the key.
    staleTime: Infinity,
    retry: false,
  });
}

/**
 * The daemon answered the validate request with a refusal of the REQUEST
 * (a 4xx with a reason in the body), as opposed to a verdict about the
 * document. `reason` is null when there was no answer at all -- no
 * endpoint, no network -- which is the only case that means "cannot check".
 */
export class ValidationRefused extends Error {
  constructor(public readonly reason: string | null) {
    super(reason ?? "the board did not answer");
    this.name = "ValidationRefused";
  }
}

/** The daemon's own words from an error response, if it gave any. */
function reasonFrom(error: unknown): string | null {
  if (!axios.isAxiosError(error) || !error.response) return null;
  // No such endpoint is an older daemon, which is "cannot check", whatever
  // the 404 page says.
  if (error.response.status === 404) return null;
  return daemonReason(error.response.data);
}

/* ---- the board's own address (daemon 2.38.0 and later) ------------------ */

export type AddressDocument =
  | { mode: "dhcp" }
  | {
      mode: "static";
      address: string;
      prefix: number;
      gateway?: string | null;
      dns: string[];
      search?: string | null;
    };

export interface AddressLive {
  mode: string;
  /** The interface `address` is on (daemon 2.41.0 and later). */
  interface?: string | null;
  address: string | null;
  gateway: string | null;
  dns: string[];
  search: string | null;
}

export interface AddressPending {
  token: string;
  document: AddressDocument;
  applied_at: DaemonTime;
  window_s: number;
}

/** One network interface the board has, as the daemon sees it (2.41.0+). */
export interface AddressInterface {
  name: string;
  /** CIDR strings, `192.0.2.20/24`. */
  addresses: string[];
  mac?: string | null;
  default_route?: boolean;
}

export interface AddressState {
  running: AddressDocument;
  configured: AddressDocument | null;
  file: "bmcd" | "hand_edited" | "unreadable";
  live: AddressLive;
  pending: AddressPending | null;
  last_revert: {
    /** A daemon time, or unix seconds (2.41.0). */
    at: DaemonTime | number;
    reason: "not_confirmed" | "requested" | "apply_failed";
    document: AddressDocument;
    /** Why, in the daemon's words (2.41.0). */
    detail?: string | null;
  } | null;
  default_window_s: number;
  /**
   * Daemon 2.41.0 and later. Absent on an older daemon, which managed the
   * bridge it assumed: read an absent field as the old behaviour (`br0`
   * present, nothing else listed), never as a refusal.
   */
  interfaces?: AddressInterface[];
  managed_interface?: string;
  managed_interface_present?: boolean;
  /** Where the previous, hand-written file was kept after a replace. */
  file_backup?: string | null;
}

export interface AddressLimits {
  prefix_min: number;
  prefix_max: number;
  window_default_s: number;
  window_min_s: number;
  window_max_s: number;
}

export interface AddressVerdict {
  document: AddressDocument;
  refusal: { reason: string } | null;
  warnings: { reason: string }[];
}

function isAddressState(value: unknown): value is AddressState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  const running = v.running as Record<string, unknown> | undefined;
  return typeof running?.mode === "string" && typeof v.live === "object";
}

function isAddressLimits(value: unknown): value is AddressLimits {
  if (typeof value !== "object" || value === null) return false;
  return (
    typeof (value as Record<string, unknown>).window_default_s === "number"
  );
}

function isAddressVerdict(value: unknown): value is AddressVerdict {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.document === "object" && Array.isArray(v.warnings);
}

export function useAddressQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["address"],
    queryFn: async () => {
      return guardedGet(
        api,
        "/bmc/network/address",
        isAddressState,
        "this daemon has no /bmc/network/address endpoint",
        { timeout: POLL_TIMEOUT_MS }
      );
    },
    // A pending change has a deadline; the card must notice the board
    // reverting on its own. Polling stops the moment the query errors.
    refetchInterval: (query) => (query.state.error ? false : 2000),
    retry: false,
  });
}

export function useAddressLimitsQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["addressLimits"],
    queryFn: async () => {
      return guardedGet(
        api,
        "/bmc/network/address/limits",
        isAddressLimits,
        "this daemon publishes no address limits"
      );
    },
    staleTime: Infinity,
    retry: false,
  });
}

/** Ask the board what it thinks of an address, without applying it. */
export function useAddressValidationQuery(document: AddressDocument | null) {
  const api = useAxiosWithAuth();
  const key = document === null ? "" : JSON.stringify(document);

  return useQuery({
    queryKey: ["addressValidate", key],
    enabled: document !== null,
    queryFn: async () => {
      let data: unknown;
      try {
        ({ data } = await api.post<unknown>(
          "/bmc/network/address/validate",
          document
        ));
      } catch (error) {
        // Same as the switch: a missing endpoint and a refused question are
        // not the same failure, and the body says which.
        throw new ValidationRefused(reasonFrom(error));
      }
      return requireDaemon(
        data,
        isAddressVerdict,
        "this daemon cannot check an address"
      );
    },
    staleTime: Infinity,
    retry: false,
  });
}

export function useTlsCertificateQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["tlsCertificate"],
    queryFn: async () => {
      return guardedGet(
        api,
        "/bmc/tls/certificate",
        isTlsCertificate,
        "this daemon has no /bmc/tls/certificate endpoint"
      );
    },
    retry: false,
  });
}

export function useAccessQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["access"],
    queryFn: async () => {
      return guardedGet(
        api,
        "/bmc/access",
        isAccessState,
        "this daemon has no /bmc/access endpoint"
      );
    },
    // One try, no retries: the card hides itself either way, and three
    // attempts only delay that by a few seconds on every older board.
    retry: false,
  });
}

/**
 * The SSH keys that may log in as `root`. `null` is a daemon without the
 * endpoint: a 404, or 200 with its page of HTML. Any other refusal is an
 * error, and the card shows the daemon's words.
 */
/**
 * The remote collector (path form `GET /bmc/syslog`). `null` is a daemon
 * without the endpoint: a 404, or 200 with its page of HTML. Any other
 * refusal is an error, and the card hides itself.
 */
export function useSyslogQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["syslog"],
    queryFn: async () => {
      try {
        const { data } = await api.get<unknown>(SYSLOG_PATH);
        return syslogSettings(data);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
  });
}

export function useSshKeysQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["sshKeys"],
    queryFn: async () => {
      try {
        const { data } = await api.get<unknown>(SSH_KEYS_PATH);
        return sshKeyListing(data);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
  });
}

/**
 * Automatic certificates: the settings and how the last attempt went. `null`
 * from a daemon that has no such endpoint. Read again while ACME is on; see
 * `acmePollMs`.
 */
export function useTlsAcmeQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["tlsAcme"],
    queryFn: async () => {
      try {
        const { data } = await api.get<unknown>(ACME_PATH);
        return acmeState(data);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    refetchInterval: (query) => acmePollMs(query.state.data),
  });
}

/**
 * Log export over OTLP/HTTP: the settings and what was sent. `null` from a
 * daemon that has no such endpoint. Read again while export is on, more slowly
 * while it is off, and when the window gets the focus: the settings may have
 * been changed from elsewhere.
 */
export function useOtlpQuery() {
  const api = useAxiosWithAuth();

  const query = useQuery({
    queryKey: ["otlp"],
    queryFn: async () => {
      try {
        const { data } = await api.get<unknown>(OTLP_PATH, {
          timeout: POLL_TIMEOUT_MS,
        });
        return otlpState(data);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    refetchInterval: (query) => {
      const state = query.state.data;
      if (!state) return false;
      return state.enabled ? OTLP_POLL_MS : OTLP_IDLE_POLL_MS;
    },
  });

  // The query library sees a tab that is hidden and shown, not a window that
  // was left for a terminal beside it and clicked again.
  const present = Boolean(query.data);
  const { refetch } = query;
  useEffect(() => {
    if (!present) return;
    const read = () => void refetch({ cancelRefetch: false });
    window.addEventListener("focus", read);
    return () => window.removeEventListener("focus", read);
  }, [present, refetch]);

  return query;
}

/**
 * The log export settings as the board has them now, for a form that must not
 * overwrite a change it has not seen.
 */
export function useReadOtlp() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return async () => {
    const { data } = await api.get<unknown>(OTLP_PATH, {
      timeout: POLL_TIMEOUT_MS,
    });
    const state = otlpState(data);
    if (!state) throw new Error("unexpected answer");
    queryClient.setQueryData(["otlp"], state);
    return state;
  };
}

/**
 * Where the board keeps its settings, and whether they will survive a reboot
 * (daemon 2.42.0 and later).
 *
 * Asked once per page load and never polled: what the storage is does not
 * change under a running board, and the one thing that changes it -- the
 * repair -- reboots it, which reloads the page. A daemon that has no such
 * endpoint (404, or a page of HTML) or that refuses the question answers
 * `null`, and the banner shows nothing. Only a request that got no answer at
 * all is an error, so the connection banner still hears about a dead board.
 */
export function useStorageQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["storage"],
    queryFn: async () => {
      try {
        const { data } = await api.get<unknown>("/bmc/storage");
        return parseStorage(data);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

/**
 * What a BMC restart does to the nodes on this board, from the revision `about`
 * reports. Not the suspense query the Info page uses: a dialog that cannot
 * learn the revision (a daemon that will not say, a board still on its first
 * password) must fall back to `unknown`, which holds for both boards, and not
 * blank the page it sits on. A known revision is asked once and kept; see
 * `rebootAnswerStaleTime`.
 */
export function useRebootNodesQuery() {
  const api = useAxiosWithAuth();

  return useQuery({
    queryKey: ["rebootNodes"],
    queryFn: async (): Promise<RebootNodes> => {
      try {
        // legacyGet throws on a non-envelope; this returns "unknown".
        const { data } = await api.get<
          APIResponse<{ board_revision?: unknown }>
        >("/bmc", { params: { opt: "get", type: "about" } });
        return nodesOnReboot(data.response?.[0]?.result?.board_revision);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) return "unknown";
        throw error;
      }
    },
    retry: false,
    staleTime: (query) => rebootAnswerStaleTime(query.state.data),
    refetchOnWindowFocus: false,
  });
}
