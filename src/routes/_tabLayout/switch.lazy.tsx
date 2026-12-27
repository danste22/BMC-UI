import { createLazyFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import SwitchSkeleton from "@/components/skeletons/network";
import SwitchConfig from "@/components/SwitchConfig";
import { SwitchMetrics } from "@/components/SwitchMetrics";
import { SwitchQos } from "@/components/SwitchQos";
import TabView from "@/components/TabView";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSwitchPortsQuery } from "@/lib/api/get";

export const Route = createLazyFileRoute("/_tabLayout/switch")({
  component: Switch,
  errorComponent: () => <div>Error loading On-board Switch</div>,
  pendingComponent: SwitchSkeleton,
});

const diagnostics = ["traffic", "errors", "macs"] as const;

export function Switch() {
  const { t } = useTranslation();
  const ports = useSwitchPortsQuery();

  return (
    <TabView>
      <Tabs defaultValue="ports" className="min-w-0 gap-4">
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
