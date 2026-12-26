import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import AcmeSheet from "@/components/AcmeSheet";
import ConfirmationModal from "@/components/ConfirmationModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { acmeActivity } from "@/lib/api/acme";
import { bmcdMessage } from "@/lib/api/bmcdMessage";
import { useTlsAcmeQuery } from "@/lib/api/get";
import { isUnanswered } from "@/lib/api/requestTimeout";
import { useDisableAcmeMutation, useRenewAcmeMutation } from "@/lib/api/set";

const ACTIVITY = {
  clock: "acme.afterClock",
  asking: "acme.asking",
  unplanned: "acme.unplanned",
} as const;

/**
 * Automatic certificates from the person's own CA, under the certificate the
 * board serves: one subject, one card.
 *
 * Nothing at all on a daemon without the endpoint.
 */
export default function AcmeSection({ installed }: { installed: boolean }) {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const acme = useTlsAcmeQuery();
  const renew = useRenewAcmeMutation();
  const disable = useDisableAcmeMutation();

  const [editing, setEditing] = useState(false);
  // A new form each time it opens, filled from what the board has then.
  const [opened, setOpened] = useState(0);
  const [turningOff, setTurningOff] = useState(false);

  const state = acme.data;

  // A new certificate has arrived: the card above shows the old one.
  const succeeded = state?.last_success;
  useEffect(() => {
    if (!succeeded) return;
    void queryClient.invalidateQueries({ queryKey: ["tlsCertificate"] });
  }, [succeeded, queryClient]);

  if (state === null || (state === undefined && !acme.error)) return null;

  // A refusal stays here. No answer at all is a toast, from the query client.
  const actionError = [
    { title: "acme.renewFailed", error: renew.error },
    { title: "acme.offFailed", error: disable.error },
  ].find(({ error }) => error && !isUnanswered(error));

  const time = (value: string | null) =>
    value === null ? (
      t("acme.never")
    ) : (
      <time dateTime={value}>
        {new Date(value).toLocaleString(i18n.language, {
          dateStyle: "medium",
          timeStyle: "medium",
        })}
      </time>
    );

  const activity = state && acmeActivity(state);

  // Off, this is one link under the card's words about one's own CA: the tab
  // is long enough, and the form says the rest.
  const on = state?.enabled === true;

  return (
    <>
      {on && <Separator />}
      <section
        // Off, close under those words: they are about the same thing.
        className={`flex flex-col gap-3 text-sm ${on ? "" : "-mt-3"}`}
        aria-label={t("acme.title")}
        data-testid="acme"
      >
        {on && (
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium">{t("acme.title")}</h3>
            <Badge variant="secondary">{t("acme.on")}</Badge>
          </div>
        )}
        {on && (
          <p className="text-muted-foreground">
            {t("acme.intro")} {t("acme.port80")}
          </p>
        )}

        {acme.error && (
          <p role="alert" className="break-words text-destructive">
            {t("acme.readFailed")} {bmcdMessage(acme.error)}
          </p>
        )}

        {state?.waiting_for_clock && (
          <p role="status" className="font-medium text-warning">
            {t("acme.clock")}
          </p>
        )}

        {state?.enabled && activity && (
          <dl className="grid gap-x-3 sm:grid-cols-[auto_1fr] sm:gap-y-1 [&>dd]:mb-2 sm:[&>dd]:mb-0 [&>dt]:text-muted-foreground">
            <dt>{t("acme.directory")}</dt>
            <dd className="break-all">{state.directory_url}</dd>
            <dt>{t("acme.names")}</dt>
            <dd className="break-all">
              {state.names.length > 0
                ? state.names.join(", ")
                : t("acme.hostName")}
            </dd>
            <dt>{t("acme.lastSuccess")}</dt>
            <dd>{time(state.last_success)}</dd>
            <dt>{t("acme.lastAttempt")}</dt>
            <dd>{time(state.last_attempt)}</dd>
            <dt>{t("acme.nextAttempt")}</dt>
            <dd role="status">
              {activity === "planned"
                ? time(state.next_attempt)
                : t(ACTIVITY[activity])}
            </dd>
          </dl>
        )}

        {state?.last_error && (
          <div
            role="alert"
            className="flex flex-col gap-1 text-destructive"
            data-testid="acme-last-error"
          >
            <p className="font-medium">{t("acme.lastError")}</p>
            <p className="break-words whitespace-pre-wrap">
              {state.last_error}
            </p>
          </div>
        )}

        {actionError?.error && (
          <div role="alert" className="flex flex-col gap-1 text-destructive">
            <p className="font-medium">{t(actionError.title)}</p>
            <p className="break-words">{bmcdMessage(actionError.error)}</p>
          </div>
        )}

        {state && (
          <div className="flex flex-wrap gap-2">
            {/* The same button on and off, so that the keyboard's place
              survives the change. */}
            <Button
              type="button"
              variant={state.enabled ? "outline" : "link"}
              size="sm"
              className={
                state.enabled
                  ? undefined
                  : "h-auto min-h-6 px-0 text-left whitespace-normal underline"
              }
              data-testid="acme-edit"
              onClick={() => {
                setOpened((n) => n + 1);
                setEditing(true);
              }}
            >
              {t(state.enabled ? "acme.change" : "acme.setUp")}
            </Button>
            {state.enabled && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={renew.isPending}
                  data-testid="acme-renew"
                  onClick={() => {
                    disable.reset();
                    renew.mutate(undefined);
                  }}
                >
                  {t("acme.renew")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disable.isPending}
                  data-testid="acme-off"
                  onClick={() => setTurningOff(true)}
                >
                  {t("acme.turnOff")}
                </Button>
              </>
            )}
          </div>
        )}

        {state && (
          <AcmeSheet
            key={opened}
            open={editing}
            onOpenChange={setEditing}
            state={state}
            installed={installed}
            onSaved={() => {
              renew.reset();
              disable.reset();
              toast({
                title: t(state.enabled ? "acme.saved" : "acme.turnedOn"),
              });
            }}
          />
        )}

        <ConfirmationModal
          isOpen={turningOff}
          onClose={() => setTurningOff(false)}
          onConfirm={() => {
            setTurningOff(false);
            renew.reset();
            disable.mutate(undefined);
          }}
          title={t("acme.turnOffTitle")}
          confirmLabel={t("acme.turnOff")}
          message={t("acme.turnOffConfirm")}
        />
      </section>
    </>
  );
}
