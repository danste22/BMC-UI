import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosInstance } from "axios";

import { useApiBase } from "@/hooks/useApiBase";

import { useAxiosWithAuth } from "./_core";
import { ACME_PATH, type AcmeSettings, acmeState } from "./acme.ts";
import type { FirmwareSources, SwitchDocument } from "./get";
import { type APIResponse, legacyResult, legacySet } from "./legacy.ts";
import { OTLP_PATH, type OtlpSettings, otlpState, otlpTest } from "./otlp.ts";
import {
  completePasswordChange,
  passwordChangedNote,
} from "./passwordChange.ts";
import {
  isUnanswered,
  LOGIN_TIMEOUT_MS,
  SLOW_CHANGE_TIMEOUT_MS,
} from "./requestTimeout.ts";
import { SSH_KEYS_PATH, type SshKeyAdded } from "./sshKeys.ts";
import { sendStateChange } from "./stateChange.ts";
import { REPAIR_HEADERS, repairBody } from "./storageView";
import { classifyApply } from "./switchApply.ts";
import { SYSLOG_PATH, type SyslogSettings } from "./syslog.ts";
import { unstageRequest } from "./unstage.ts";

// Every mutation's failure is toasted once, by the query client's
// MutationCache (`reportMutationError`), with the board's own words.
// `meta.errorTitle` names the toast's title (an i18n key); `meta.shownInPlace`
// says which errors the page already shows where they happened.

interface LoginResponse {
  id: string;
  description: string;
  name: string;
  username: string;
}

export function useLoginMutation() {
  const api = useAxiosWithAuth();

  return useMutation({
    // The sign-in form says what went wrong under the fields.
    meta: { shownInPlace: () => true },
    mutationKey: ["loginMutation"],
    mutationFn: async (variables: { username: string; password: string }) => {
      const response = await api.post<LoginResponse>(
        `/bmc/authenticate`,
        variables,
        { timeout: LOGIN_TIMEOUT_MS }
      );
      return response.data;
    },
  });
}

export function usePowerNodeMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "nodes.powerFailed" },
    mutationKey: ["nodePowerMutation"],
    mutationFn: async (variables: { nodeId: number; powerOn: boolean }) => {
      return legacySet<string>(api, "power", {
        [`node${variables.nodeId}`]: variables.powerOn ? "1" : "0",
      });
    },
    onSettled: () => {
      // Invalidate the query for the power tab data
      void queryClient.invalidateQueries({ queryKey: ["nodesTabData"] });
    },
  });
}

interface NodePayload {
  name?: string;
  module_name?: string;
  /** Console speed. Left out when it is not being changed. */
  uart_baud?: number;
}

interface NodeInfoPayload {
  Node1: NodePayload;
  Node2: NodePayload;
  Node3: NodePayload;
  Node4: NodePayload;
}

export function useSetNodeInfoMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "nodes.saveFailed" },
    mutationKey: ["setNodeInfoMutation"],
    mutationFn: async (nodeInfo: NodeInfoPayload) => {
      await sendStateChange<void>(api, "/bmc", {
        data: nodeInfo,
        params: {
          opt: "set",
          type: "node_info",
        },
      });
    },
    onSettled: () => {
      // Invalidate the query for the power tab data
      void queryClient.invalidateQueries({ queryKey: ["nodesTabData"] });
    },
  });
}

export function useResetNodeMutation() {
  const api = useAxiosWithAuth();

  return useMutation({
    meta: { errorTitle: "nodes.pmError" },
    mutationKey: ["setResetNodeMutation"],
    mutationFn: async (nodeId: number) => {
      return legacySet<string>(api, "reset", { node: nodeId });
    },
  });
}

export function useNetworkResetMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "network.resetSwitchButton" },
    mutationKey: ["networkResetMutation"],
    mutationFn: async () => {
      return legacySet<string>(api, "network", { cmd: "reset" });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["infoTabData"] });
    },
  });
}

export function useRebootBMCMutation() {
  const api = useAxiosWithAuth();

  return useMutation({
    meta: { errorTitle: "info.rebootFailed" },
    mutationKey: ["rebootBMCMutation"],
    mutationFn: async () => {
      return legacySet<string>(api, "reboot");
    },
  });
}

/**
 * Erase the settings volume that could not be mounted and reboot (daemon
 * 2.42.0 and later). The daemon requires `Content-Type: application/json`, so
 * it is set here rather than left to axios's guess.
 * 202 `{"rebooting": true}` is the daemon agreeing; a refusal is 409, 400 or
 * 500 with its reason in the legacy envelope, which `bmcdMessage` reads.
 */
export function useRepairStorageMutation() {
  const api = useAxiosWithAuth();

  return useMutation({
    meta: { errorTitle: "storage.repairFailed" },
    mutationKey: ["repairStorageMutation"],
    mutationFn: async () => {
      await api.post("/bmc/storage/repair", repairBody(), {
        headers: REPAIR_HEADERS,
        timeout: SLOW_CHANGE_TIMEOUT_MS,
      });
    },
  });
}

export function useReloadBMCMutation() {
  const api = useAxiosWithAuth();

  return useMutation({
    meta: { errorTitle: "info.reloadDaemonFailed" },
    mutationKey: ["reloadBMCMutation"],
    mutationFn: async () => {
      return legacySet<string>(api, "reload");
    },
  });
}

export function useUSBModeMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "usb.changeFailedTitle" },
    mutationKey: ["usbModeMutation"],
    mutationFn: async (variables: { node: number; mode: number }) => {
      return legacySet<string>(api, "usb", {
        mode: variables.mode,
        node: variables.node,
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["usbTabData"] });
    },
  });
}

export function useCoolingDeviceMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "info.fanNotApplied" },
    mutationKey: ["coolingDeviceMutation"],
    mutationFn: async (variables: {
      device: string;
      speed: number;
      /**
       * Whether the step is a request or a hold.
       *
       * `manual` pauses the zone's governor first, so the step stays put.
       * `auto` hands the fan back and ignores `speed`. Omitted, the daemon
       * writes the step and leaves the governor running -- which is what
       * this control did before holds existed, and what makes the plain
       * slider a control that lies.
       */
      mode?: "auto" | "manual";
    }) => {
      return legacySet<string>(api, "cooling", {
        device: variables.device,
        speed: variables.speed,
        ...(variables.mode ? { mode: variables.mode } : {}),
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["coolingDevices"] });
    },
  });
}

export function useUSBNode1Mutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "usb.changeFailedTitle" },
    mutationKey: ["usbNode1Mutation"],
    mutationFn: async (variables: { alternative_port: boolean }) => {
      return legacySet<string>(api, "usb_node1", {
        alternative_port: variables.alternative_port ? "" : null,
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["usbNode1"] });
    },
  });
}

/** Replaces the configured firmware sources. */
export function useSetFirmwareSourcesMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "firmwareUpgrade.sourcesRejected" },
    mutationKey: ["setFirmwareSources"],
    mutationFn: async (sources: FirmwareSources) => {
      return legacySet<FirmwareSources>(api, "firmware_sources", {
        sources: JSON.stringify(sources),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["firmwareSources"] });
      // The catalogue is derived from the sources, so it is now stale.
      await queryClient.invalidateQueries({ queryKey: ["firmwareAvailable"] });
    },
  });
}

/**
 * Stages a chosen version.
 *
 * The daemon delegates to the same updater the command line uses, so the
 * interface cannot install something `tpi-selfupdate` would refuse.
 */
export function useInstallFirmwareMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "firmwareUpgrade.installFailed" },
    mutationKey: ["installFirmware"],
    mutationFn: async (variables: {
      source: string;
      version: string;
      allowDowngrade?: boolean;
      /**
       * Set for a candidate the board already holds. An image on the SD card
       * is not fetched, so it does not go through `firmware_install` -- the
       * daemon refuses that pair by design, and posting it was a 400 at the
       * end of a selection that otherwise worked.
       */
      localFile?: string;
    }) => {
      // The board fetches and stages the image before it answers.
      return variables.localFile
        ? legacySet(
            api,
            "firmware",
            { local: 1, file: variables.localFile },
            { timeout: SLOW_CHANGE_TIMEOUT_MS }
          )
        : legacySet(
            api,
            "firmware_install",
            {
              source: variables.source,
              version: variables.version,
              ...(variables.allowDowngrade ? { allow_downgrade: 1 } : {}),
            },
            { timeout: SLOW_CHANGE_TIMEOUT_MS }
          );
    },
    onSuccess: async () => {
      // The slot panel now has something staged to report.
      await queryClient.invalidateQueries({ queryKey: ["firmwareSlots"] });
    },
  });
}

/**
 * Cancels a staged firmware update (BMC-Firmware#124).
 *
 * The next reboot then starts the firmware that is running, and the slot panel
 * stops offering a reboot into an image that will not be taken. The board says
 * 409, and changes nothing, while an install is still writing or while the new
 * firmware is being checked on its first boot; that is shown as it is said.
 *
 * Settled rather than succeeded: a request that timed out may still have
 * reached the board, so the slots are read again whatever the answer was.
 */
export function useUnstageFirmwareMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "firmwareUpgrade.unstageFailed" },
    mutationKey: ["unstageFirmware"],
    mutationFn: async () => {
      const response = await sendStateChange<APIResponse<unknown>>(
        api,
        "/bmc",
        unstageRequest()
      );
      return legacyResult(response.data);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["firmwareSlots"] }),
  });
}

/**
 * Renames the board.
 *
 * The rename moves the metrics `instance` label with it, so a Prometheus
 * history does not follow the board. That is a decision rather than a side
 * effect, and the card says so before this runs.
 */
export function useSetHostnameMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "settings.hostnameTitle" },
    mutationKey: ["setHostname"],
    mutationFn: async (name: string) => {
      return legacySet(api, "hostname", { name });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["hostname"] });
      // The header shows the name too, and it reads it from `about`.
      await queryClient.invalidateQueries({ queryKey: ["aboutTabData"] });
    },
  });
}

/**
 * Replace the collector settings. Disable keeps the last host, port and
 * protocol, so those fields stay in the body.
 */
export function useSetSyslogMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "settings.syslogTitle" },
    mutationKey: ["setSyslog"],
    mutationFn: async (body: SyslogSettings) => {
      await api.put(SYSLOG_PATH, body);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["syslog"] }),
  });
}

/** Replaces the time sources. An empty list restores the image's own pool. */
export function useSetNtpMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "settings.timeTitle" },
    mutationKey: ["setNtp"],
    mutationFn: async (servers: string[]) => {
      return legacySet(api, "ntp", { servers: servers.join(",") });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["ntp"] });
    },
  });
}

/** What an import did, field by field. */
export interface ImportReport {
  applied: string[];
  skipped: string[];
  failed: string[];
}

export function useImportConfigMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "settings.configTitle" },
    mutationKey: ["importConfig"],
    mutationFn: async (document: string) => {
      return legacySet<ImportReport>(
        api,
        "config",
        { config: document },
        { timeout: SLOW_CHANGE_TIMEOUT_MS }
      );
    },
    onSuccess: async () => {
      // An import can touch any of these, so none of them can be trusted.
      await queryClient.invalidateQueries();
    },
  });
}

/**
 * Change a local account's password (bmcd 2.36.0).
 *
 * The CURRENT password travels with it, always -- the daemon requires it even
 * from an operator a proxy vouched for, because a certificate proves the
 * gateway trusts you rather than that you hold this board's console.
 *
 * Nothing here is cached or logged. `mutationKey` carries no payload and the
 * component keeps the fields in local state that it clears on success.
 *
 * Success waits for `/bmc/access` to come back without `factory_password`.
 * The gate reads that cache and shows the rest of the interface when the
 * flag is not true. On a page with a session of its own the board has just
 * dropped that session, so the reread is a 401: also success, and the login
 * page asks for the new password. Any other reread that fails, or a document
 * that still has the flag, rejects: the form stays filled, and the error
 * toast says the password was saved.
 */
export function useSetPasswordMutation() {
  const api = useAxiosWithAuth();
  const { unauthorized } = useApiBase();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "access.passwordFailed" },
    mutationKey: ["setPassword"],
    mutationFn: async (body: {
      username: string;
      current_password: string;
      new_password: string;
    }) => {
      await completePasswordChange({
        post: () => api.post("/bmc/access/password", body),
        refetchAccess: async (queryKey) => {
          await queryClient.refetchQueries(
            { queryKey },
            { throwOnError: true }
          );
          return queryClient.getQueryData<{ factory_password?: boolean }>(
            queryKey
          );
        },
        // The same test `useAxiosWithAuth` uses to clear the session.
        ownSession:
          unauthorized === "logout"
            ? {
                leaveNote: () => passwordChangedNote.leave(),
                clearNote: () => passwordChangedNote.clear(),
              }
            : undefined,
      });
    },
  });
}

/** Replace the CA whose client certificates may name an operator. */
export function useSetClientCaMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "access.caFailed" },
    mutationKey: ["setClientCa"],
    mutationFn: async (body: { pem: string; identity_header?: string }) => {
      await api.put("/bmc/access/client-ca", body);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["access"] }),
  });
}

/**
 * Let one more public key log in as `root`. The list is read again however
 * the request ends: a 500 can mean the file did change.
 */
export function useAddSshKeyMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      errorTitle: "sshKeys.addFailed",
      // The form keeps a refusal under the field, where the key can be put right.
      shownInPlace: (error: unknown) => !isUnanswered(error),
    },
    mutationKey: ["addSshKey"],
    mutationFn: async (key: string) => {
      const { data } = await api.post<SshKeyAdded>(SSH_KEYS_PATH, { key });
      return data;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["sshKeys"] }),
  });
}

/** Take away every line holding this key. Read again, as above. */
export function useRemoveSshKeyMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "sshKeys.removeFailed" },
    mutationKey: ["removeSshKey"],
    mutationFn: async (fingerprint: string) => {
      await api.delete(SSH_KEYS_PATH, { data: { fingerprint } });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["sshKeys"] }),
  });
}

/**
 * Install a certificate and its key.
 *
 * The daemon validates before it writes anything -- the key must belong to
 * the certificate, it must be valid now, permit server authentication and
 * name this board -- and the refusal carries the reason, which is what the
 * card shows. Nothing is stored by halves.
 *
 * It takes effect on the next connection, with no restart and no dropped
 * session, so the query is simply invalidated and the card redraws.
 */
export function useInstallCertificateMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "certificate.installFailed" },
    mutationKey: ["installCertificate"],
    mutationFn: async (body: { certificate: string; private_key: string }) => {
      await api.put("/bmc/tls/certificate", body);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["tlsCertificate"] }),
  });
}

/** Remove an installed certificate; the board issues its own at once. */
export function useResetCertificateMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "certificate.resetFailed" },
    mutationKey: ["resetCertificate"],
    mutationFn: async () => {
      await api.delete("/bmc/tls/certificate");
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["tlsCertificate"] }),
  });
}

/**
 * The three changes of automatic certificates. Each answers with the new
 * state. What the board refuses stays on the page where it was asked, so only
 * no answer at all is a toast. The certificate is read again with the state:
 * who owns it changes with these.
 */
function useAcmeChange<TVariables>(
  errorTitle: string,
  send: (api: AxiosInstance, variables: TVariables) => Promise<unknown>
) {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      errorTitle,
      shownInPlace: (error: unknown) => !isUnanswered(error),
    },
    // The variables hold the EAB key: forgotten as soon as nothing shows them.
    gcTime: 0,
    mutationFn: (variables: TVariables) => send(api, variables),
    onSuccess: (data) => {
      const state = acmeState(data);
      if (state) queryClient.setQueryData(["tlsAcme"], state);
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tlsAcme"] }),
        queryClient.invalidateQueries({ queryKey: ["tlsCertificate"] }),
      ]),
  });
}

/** Turn ACME on, or change its settings. A first attempt starts at once. */
export function useSetAcmeMutation() {
  return useAcmeChange(
    "acme.saveFailed",
    async (api, settings: AcmeSettings) =>
      (await api.put<unknown>(ACME_PATH, settings)).data
  );
}

export function useRenewAcmeMutation() {
  return useAcmeChange(
    "acme.renewFailed",
    async (api) => (await api.post<unknown>(`${ACME_PATH}/renew`)).data
  );
}

/**
 * Store the log export settings. A refusal stays in the form, so only no
 * answer at all is a toast.
 */
export function useSetOtlpMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      errorTitle: "otlp.saveFailed",
      shownInPlace: (error: unknown) => !isUnanswered(error),
    },
    // The variables hold header values: forgotten as soon as nothing shows them.
    gcTime: 0,
    mutationKey: ["setOtlp"],
    mutationFn: async (settings: OtlpSettings) =>
      (await api.put<unknown>(OTLP_PATH, settings)).data,
    onSuccess: (data) => {
      const state = otlpState(data);
      if (state) queryClient.setQueryData(["otlp"], state);
    },
    // Read back, also after no answer. Not waited for: the button is usable as
    // soon as the outcome is shown.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["otlp"] });
    },
  });
}

/** Send one test line with the stored settings; the board waits up to 10 s. */
export function useTestOtlpMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      errorTitle: "otlp.testFailed",
      shownInPlace: (error: unknown) => !isUnanswered(error),
    },
    mutationKey: ["testOtlp"],
    mutationFn: async () => {
      const { data } = await api.post<unknown>(`${OTLP_PATH}/test`);
      const outcome = otlpTest(data);
      if (!outcome) throw new Error("unexpected answer");
      return outcome;
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["otlp"] });
    },
  });
}

/** Turn ACME off. The certificate in use stays. */
export function useDisableAcmeMutation() {
  return useAcmeChange(
    "acme.offFailed",
    async (api) => (await api.delete<unknown>(ACME_PATH)).data
  );
}

/**
 * Apply a switch configuration, to be confirmed.
 *
 * Answers 202, not 200. The configuration is on the switch and is not yours
 * to keep: confirm within the window or the board puts the previous one back
 * by itself.
 */
export function useApplySwitchMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    // A refusal the card asks about is shown there, not toasted as well.
    meta: {
      errorTitle: "switchConfig.applyFailed",
      shownInPlace: (error: unknown) =>
        error instanceof Error && classifyApply(error).kind !== "other",
    },
    mutationKey: ["applySwitch"],
    // A preset with its parameters, or a whole document. The daemon reads
    // either, and the editor sends documents while the preset buttons send
    // presets -- because the board is the only thing that expands a preset.
    mutationFn: async (body: SwitchDocument | Record<string, unknown>) => {
      // Typed at the call rather than cast afterwards: `axios.put` is
      // generic, and asking it for the shape is the difference between a
      // checked value and an `any` wearing a type.
      const { data } = await api.put<{ token: string; window_s: number }>(
        "/bmc/network/switch",
        body
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["switch"] }),
  });
}

/**
 * Keep a pending change.
 *
 * This request IS the proof. After an apply the old path no longer exists, so
 * if it reaches the board at all, the new configuration works.
 */
export function useConfirmSwitchMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "switchConfig.confirmFailed" },
    mutationKey: ["confirmSwitch"],
    mutationFn: async (token: string) => {
      await api.post("/bmc/network/switch/confirm", { token });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["switch"] }),
  });
}

/** Put a pending change back now, rather than waiting out its window. */
export function useRevertSwitchMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "switchConfig.revertFailed" },
    mutationKey: ["revertSwitch"],
    mutationFn: async () => {
      await api.post("/bmc/network/switch/revert");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["switch"] }),
  });
}

/**
 * Apply an address, to be confirmed at the new address. The daemon answers
 * 202; nothing is kept until `confirm` reaches it there.
 */
export function useApplyAddressMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "addressCard.applyFailed" },
    mutationKey: ["applyAddress"],
    mutationFn: async (body: Record<string, unknown>) => {
      const { data } = await api.put<{ token: string; window_s: number }>(
        "/bmc/network/address",
        body
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["address"] }),
  });
}

/** Keep a pending address. Reaching the board at all is the proof. */
export function useConfirmAddressMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "addressCard.confirmFailed" },
    mutationKey: ["confirmAddress"],
    mutationFn: async (token: string) => {
      await api.post("/bmc/network/address/confirm", { token });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["address"] }),
  });
}

export function useRevertAddressMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "addressCard.revertFailed" },
    mutationKey: ["revertAddress"],
    mutationFn: async () => {
      await api.post("/bmc/network/address/revert");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["address"] }),
  });
}

/** Stop trusting any proxy. Refused by the daemon when asked THROUGH one. */
export function useRemoveClientCaMutation() {
  const api = useAxiosWithAuth();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "access.caFailed" },
    mutationKey: ["removeClientCa"],
    mutationFn: async () => {
      await api.delete("/bmc/access/client-ca");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["access"] }),
  });
}
