import { useState } from "react";
import { useTranslation } from "react-i18next";

import LoadingButton from "@/components/LoadingButton";
import TextField from "@/components/TextField";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useSyslogQuery } from "@/lib/api/get";
import { useSetSyslogMutation } from "@/lib/api/set";
import {
  DEFAULT_SYSLOG_PORT,
  isSyslogProtocol,
  syslogBody,
  syslogChanged,
  syslogProblem,
  type SyslogProtocol,
  type SyslogSettings,
} from "@/lib/api/syslog";

interface Draft {
  enable: boolean;
  host: string;
  port: string;
  protocol: SyslogProtocol;
}

function draftFrom(settings: SyslogSettings): Draft {
  return {
    enable: settings.enable,
    host: settings.host,
    port: String(settings.port),
    protocol: settings.protocol,
  };
}

const EMPTY: Draft = {
  enable: false,
  host: "",
  port: String(DEFAULT_SYSLOG_PORT),
  protocol: "udp",
};

/**
 * Where this BMC sends its system log.
 *
 * An older daemon has no such endpoint. A card that cannot work is not shown
 * as a card that is broken.
 *
 * The limits are stated on the card: the collector is not authenticated and
 * the lines are plaintext; a name typed at a failed login is in that log;
 * UDP can lose boot lines.
 */
export default function SyslogCard() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const syslog = useSyslogQuery();
  const save = useSetSyslogMutation();

  const current = syslog.data ?? null;
  const [draft, setDraft] = useState<Draft>(
    current ? draftFrom(current) : EMPTY
  );
  const seenKey = current ? JSON.stringify(current) : "";
  const [seen, setSeen] = useState(seenKey);
  if (seen !== seenKey) {
    setSeen(seenKey);
    setDraft(current ? draftFrom(current) : EMPTY);
  }

  // Hide while the first read is in flight, so an older board does not flash
  // a card it cannot keep. Hide when the daemon has no endpoint, and when
  // the read failed: a card that cannot work is not shown as broken.
  if (syslog.isPending || syslog.isError || current === null) return null;

  const problem = syslogProblem(draft);
  const changed = syslogChanged(current, draft);
  const protocols = [
    { value: "udp", label: t("settings.syslogProtocolUdp") },
    { value: "tcp", label: t("settings.syslogProtocolTcp") },
  ];

  const apply = () => {
    if (problem !== null || !isSyslogProtocol(draft.protocol)) return;
    save.mutate(syslogBody({ ...draft, protocol: draft.protocol }), {
      onSuccess: () =>
        toast({
          title: t("settings.syslogTitle"),
          description: draft.enable
            ? t("settings.syslogSaved")
            : t("settings.syslogDisabled"),
        }),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("settings.syslogTitle")}</CardTitle>
        <CardDescription>{t("settings.syslogIntro")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Field orientation="horizontal" className="items-start">
          <Switch
            id="syslog-enable"
            checked={draft.enable}
            onCheckedChange={(enable) => setDraft({ ...draft, enable })}
          />
          <FieldContent>
            <FieldLabel htmlFor="syslog-enable">
              {t("settings.syslogEnable")}
            </FieldLabel>
          </FieldContent>
        </Field>

        <TextField
          name="syslog-host"
          label={t("settings.syslogHost")}
          value={draft.host}
          spellCheck={false}
          autoCapitalize="none"
          placeholder={t("settings.syslogHostPlaceholder")}
          onChange={(e) => setDraft({ ...draft, host: e.target.value })}
        />

        <div className="flex flex-wrap gap-3">
          <TextField
            name="syslog-port"
            label={t("settings.syslogPort")}
            className="w-28"
            value={draft.port}
            inputMode="numeric"
            spellCheck={false}
            onChange={(e) => setDraft({ ...draft, port: e.target.value })}
          />
          <Field className="min-w-28 flex-1">
            <FieldLabel htmlFor="syslog-protocol">
              {t("settings.syslogProtocol")}
            </FieldLabel>
            <Select
              items={protocols}
              value={draft.protocol}
              onValueChange={(protocol) => {
                if (isSyslogProtocol(protocol)) {
                  setDraft({ ...draft, protocol });
                }
              }}
            >
              <SelectTrigger id="syslog-protocol" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {protocols.map((protocol) => (
                    <SelectItem key={protocol.value} value={protocol.value}>
                      {protocol.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </div>

        {problem === "host" && (
          <p className="text-sm text-destructive">
            {t("settings.syslogHostBad")}
          </p>
        )}
        {problem === "port" && (
          <p className="text-sm text-destructive">
            {t("settings.syslogPortBad")}
          </p>
        )}

        <p className="text-sm text-muted-foreground">
          {t("settings.syslogNote")}
        </p>

        <div>
          <LoadingButton
            type="button"
            disabled={!changed || problem !== null || save.isPending}
            isLoading={save.isPending}
            onClick={apply}
          >
            {t("ui.save")}
          </LoadingButton>
        </div>
      </CardContent>
    </Card>
  );
}
