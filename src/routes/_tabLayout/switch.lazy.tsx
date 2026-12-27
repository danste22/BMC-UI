import { createLazyFileRoute } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import SwitchSkeleton from "@/components/skeletons/network";
import SwitchConfig from "@/components/SwitchConfig";
import { SwitchMetrics } from "@/components/SwitchMetrics";
import { SwitchQos } from "@/components/SwitchQos";
import TabView from "@/components/TabView";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSwitchPortsQuery, useSwitchQuery } from "@/lib/api/get";
import { useQos } from "@/lib/api/metrics";
import { parseSwitchTab, type SwitchTab } from "@/lib/api/switchTab";

export const Route = createLazyFileRoute("/_tabLayout/switch")({
  component: SwitchRoute,
  errorComponent: () => <div>Error loading On-board Switch</div>,
  pendingComponent: SwitchSkeleton,
});

const diagnostics = ["traffic", "errors", "macs"] as const;

/**
 * `tab` and `onTabChange` rather than a router search read, because the fleet
 * renders this component with no router above it. Without them the page keeps
 * the open tab itself.
 */
export function Switch({
  tab,
  onTabChange,
}: {
  tab?: SwitchTab;
  onTabChange?: (tab: SwitchTab) => void;
}) {
  const [ownTab, setOwnTab] = useState<SwitchTab>("ports");
  const open = tab ?? ownTab;
  const show = onTabChange ?? setOwnTab;
  const { t } = useTranslation();
  const ports = useSwitchPortsQuery();
  const uplink = useSwitchQuery();
  const limits = useQos(true);

  // A trial goes back by itself when nobody confirms it, and its buttons are
  // on one tab only. Say so on the others.
  const waiting = (
    [
      ["ports", "metrics.portSettings", Boolean(uplink.data?.pending)],
      ["qos", "metrics.qos", Boolean(limits.data?.pending)],
    ] as const
  ).filter(([on, , pending]) => pending && on !== open);

  return (
    <TabView>
      <Tabs
        value={open}
        onValueChange={(value) => {
          const next = parseSwitchTab(value);
          if (next) show(next);
        }}
        className="min-w-0 gap-4"
      >
        <TabsList
          aria-label={t("switchConfig.title")}
          className="max-w-full flex-wrap justify-start gap-1 group-data-horizontal/tabs:h-auto *:data-[slot=tabs-trigger]:h-auto"
        >
          <TabsTrigger value="ports">{t("metrics.portSettings")}</TabsTrigger>
          {diagnostics.map((view) => (
            <TabsTrigger key={view} value={view}>
              {t(`metrics.${view}`)}
            </TabsTrigger>
          ))}
          <TabsTrigger value="qos">{t("metrics.qos")}</TabsTrigger>
        </TabsList>
        {waiting.map(([on, label]) => (
          <Alert key={on} variant="warning">
            <TriangleAlert />
            <AlertTitle className="flex flex-wrap items-center gap-3">
              {t("metrics.trialElsewhere", { tab: t(label) })}
              <Button type="button" size="sm" onClick={() => show(on)}>
                {t("metrics.showTrial")}
              </Button>
            </AlertTitle>
          </Alert>
        ))}
        <TabsContent value="ports" keepMounted>
          <SwitchConfig />
        </TabsContent>
        {diagnostics.map((view) => (
          <TabsContent key={view} value={view}>
            <SwitchMetrics view={view} links={ports.data ?? []} />
          </TabsContent>
        ))}
        <TabsContent value="qos">
          <SwitchQos />
        </TabsContent>
      </Tabs>
    </TabView>
  );
}

/** The routed form: the open tab lives in `?tab=`, so a refresh keeps it. */
function SwitchRoute() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Switch
      tab={tab ?? "ports"}
      onTabChange={(next) =>
        // Replaced rather than added, so "back" leaves the page and does not
        // step through every tab that was opened.
        void navigate({
          search: next === "ports" ? {} : { tab: next },
          replace: true,
          resetScroll: false,
        })
      }
    />
  );
}
