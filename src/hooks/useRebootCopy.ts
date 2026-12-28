import { useTranslation } from "react-i18next";

import { useRebootNodesQuery } from "@/lib/api/get";

/**
 * The words about the nodes in every dialog that reboots the BMC, chosen by
 * the board's revision.
 *
 * On every board the nodes lose their network for about half a minute. A v2.5
 * keeps their power; a v2.4 normally does with firmware v2.65.0 or newer, but
 * not certainly (see `boardRevision.ts`). Until the revision is known -- or
 * when it is one this interface does not know -- the copy holds for both.
 */
export function useRebootCopy() {
  const { t } = useTranslation();
  const { data } = useRebootNodesQuery();
  const nodes = data ?? "unknown";

  return {
    nodes,
    /** The Settings reboot dialog, and the banner's. */
    modal:
      nodes === "keep_running"
        ? t("rebootNodes.modalKeep")
        : nodes === "may_power_cycle"
          ? t("rebootNodes.modal24")
          : t("rebootNodes.modalUnknown"),
    /** The line under the Reboot button. */
    note:
      nodes === "keep_running"
        ? t("rebootNodes.noteKeep")
        : nodes === "may_power_cycle"
          ? t("rebootNodes.note24")
          : t("rebootNodes.noteUnknown"),
    /** The dialog that reboots to start a staged firmware. */
    upgrade:
      nodes === "keep_running"
        ? t("rebootNodes.upgradeKeep")
        : nodes === "may_power_cycle"
          ? t("rebootNodes.upgrade24")
          : t("rebootNodes.upgradeUnknown"),
    /** The repair dialog's warning: nothing to say on a v2.5. */
    repair:
      nodes === "keep_running"
        ? null
        : nodes === "may_power_cycle"
          ? t("storage.repairNodes")
          : t("storage.repairNodesUnknown"),
  };
}
