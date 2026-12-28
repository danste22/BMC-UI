import { useState } from "react";
import { useTranslation } from "react-i18next";

import LoadingButton from "@/components/LoadingButton";
import OtlpSheet from "@/components/OtlpSheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { bmcdMessage } from "@/lib/api/bmcdMessage";
import { useOtlpQuery } from "@/lib/api/get";
import { headerInPlainText } from "@/lib/api/otlp";
import { isUnanswered } from "@/lib/api/requestTimeout";
import { useTestOtlpMutation } from "@/lib/api/set";

/**
 * Log export over OTLP/HTTP: whether it is on, where to, and how it goes. The
 * form is in a sheet, so that the page stays short.
 *
 * Nothing at all on a daemon without the endpoint.
 */
export default function OtlpCard() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const otlp = useOtlpQuery();
  const test = useTestOtlpMutation();

  const [editing, setEditing] = useState(false);
  // A new form each time it opens, filled from what the board has then.
  const [opened, setOpened] = useState(0);

  const state = otlp.data;
  // Hidden until the board has answered, so an older board does not flash a
  // card it cannot keep.
  if (!state) return null;

  const { status, endpoint } = state;
  const plainText =
    endpoint !== null &&
    headerInPlainText(
      {
        endpoint,
        caText: "",
        caRemoved: false,
        headerChoice: "keep",
        headerNames: [],
      },
      state
    );
  const count = (value: number) => value.toLocaleString(i18n.language);
  // A refusal stays here. No answer at all is a toast, from the query client.
  const testError = test.error && !isUnanswered(test.error) ? test.error : null;

  return (
    <Card data-testid="otlp">
      <CardHeader>
        <CardTitle>{t("otlp.title")}</CardTitle>
        <CardDescription>{t("otlp.intro")}</CardDescription>
        <CardAction>
          <Badge variant={state.enabled ? "secondary" : "outline"}>
            {t(state.enabled ? "otlp.on" : "otlp.off")}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        {otlp.error && (
          <p role="alert" className="break-words text-destructive">
            {t("otlp.readFailed")} {bmcdMessage(otlp.error)}
          </p>
        )}

        {endpoint !== null && (
          <dl className="grid gap-x-3 sm:grid-cols-[auto_1fr] sm:gap-y-1 [&>dd]:mb-2 sm:[&>dd]:mb-0 [&>dt]:text-muted-foreground">
            <dt>{t("otlp.endpoint")}</dt>
            <dd className="break-all">{endpoint}</dd>
            <dt>{t("otlp.waiting")}</dt>
            <dd>{count(status.queued)}</dd>
            <dt>{t("otlp.sent")}</dt>
            <dd>{count(status.sent)}</dd>
            <dt>{t("otlp.dropped")}</dt>
            <dd>{count(status.dropped)}</dd>
            <dt>{t("otlp.lastSuccess")}</dt>
            <dd>
              {status.last_success === null ? (
                t("otlp.never")
              ) : (
                <time dateTime={status.last_success}>
                  {new Date(status.last_success).toLocaleString(i18n.language, {
                    dateStyle: "medium",
                    timeStyle: "medium",
                  })}
                </time>
              )}
            </dd>
          </dl>
        )}

        {status.last_error && (
          <div
            role="alert"
            className="flex flex-col gap-1 text-destructive"
            data-testid="otlp-last-error"
          >
            <p className="font-medium">{t("otlp.lastError")}</p>
            <p className="break-words">{status.last_error}</p>
          </div>
        )}

        {plainText && (
          <p className="font-medium text-warning">{t("otlp.plainText")}</p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            data-testid="otlp-edit"
            onClick={() => {
              setOpened((n) => n + 1);
              setEditing(true);
            }}
          >
            {t(endpoint === null ? "otlp.setUp" : "otlp.change")}
          </Button>
          {endpoint !== null && (
            <LoadingButton
              type="button"
              variant="outline"
              isLoading={test.isPending}
              data-testid="otlp-test"
              onClick={() => test.mutate()}
            >
              {t("otlp.test")}
            </LoadingButton>
          )}
        </div>

        {/* One region that is always there, so the outcome is announced. */}
        <div role="status" className="flex flex-col gap-1 empty:-mt-4">
          {test.isPending && <p>{t("otlp.testing")}</p>}
          {test.data?.ok && <p>{t("otlp.testOk")}</p>}
          {test.data && !test.data.ok && (
            <>
              <p className="font-medium text-destructive">
                {t("otlp.testBad")}
              </p>
              <p className="break-words text-destructive">{test.data.error}</p>
              {test.data.status !== null && (
                <p className="text-destructive">
                  {t("otlp.testStatus", { status: test.data.status })}
                </p>
              )}
            </>
          )}
          {testError && (
            <>
              <p className="font-medium text-destructive">
                {t(
                  (testError as { response?: { status?: number } }).response
                    ?.status === 409
                    ? "otlp.testBusy"
                    : "otlp.testFailed"
                )}
              </p>
              <p className="break-words text-destructive">
                {bmcdMessage(testError)}
              </p>
            </>
          )}
        </div>

        <OtlpSheet
          key={opened}
          open={editing}
          onOpenChange={setEditing}
          state={state}
          onSaved={() => {
            test.reset();
            toast({ title: t("otlp.saved") });
          }}
        />
      </CardContent>
    </Card>
  );
}
