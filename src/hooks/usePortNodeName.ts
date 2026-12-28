import { useTranslation } from "react-i18next";

import { useNodeInfoQuery } from "@/lib/api/get";
import { portNodeName } from "@/lib/nodeNames";

/**
 * The own name of the node on a switch port, for any page that names ports:
 * `node1`..`node4` give the name set under Power Control, or null; every other
 * port gives null.
 */
export function usePortNodeName() {
  const { t } = useTranslation();
  const { data: nodeInfo } = useNodeInfoQuery();
  return (port: string) =>
    portNodeName(nodeInfo, port, (nodeId) => t("nodes.node", { nodeId }));
}
