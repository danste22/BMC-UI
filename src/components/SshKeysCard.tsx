import { Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";

import ConfirmationModal from "@/components/ConfirmationModal";
import CopyButton from "@/components/CopyButton";
import KeyTextInput from "@/components/KeyTextInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { useKeyText } from "@/hooks/useKeyText";
import { bmcdMessage } from "@/lib/api/bmcdMessage";
import { useSshKeysQuery } from "@/lib/api/get";
import { isUnanswered } from "@/lib/api/requestTimeout";
import { useAddSshKeyMutation, useRemoveSshKeyMutation } from "@/lib/api/set";
import { isLastKey, type SshKey } from "@/lib/api/sshKeys";

/**
 * The public keys that may log in as `root` over SSH.
 *
 * Unlike the cards beside it, this one does not hide on an older daemon: it
 * says the firmware is too old, so that nobody looks for the keys elsewhere on
 * the page.
 */
export default function SshKeysCard() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const listing = useSshKeysQuery();
  const remove = useRemoveSshKeyMutation();

  const [adding, setAdding] = useState(false);
  // Kept while the dialog closes, so that its words do not vanish first.
  const [target, setTarget] = useState<SshKey | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (listing.isPending) return null;

  const data = listing.data;
  const unreadable = data?.unreadable_lines ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("sshKeys.title")}</CardTitle>
        {data !== null && (
          <CardDescription>{t("sshKeys.intro")}</CardDescription>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {data === null && <p className="text-sm">{t("sshKeys.tooOld")}</p>}
        {listing.error && (
          <p role="alert" className="text-sm text-destructive">
            {t("sshKeys.listFailed")}: {bmcdMessage(listing.error)}
          </p>
        )}
        {data && (
          <>
            {unreadable.length > 0 && (
              <p className="text-sm text-warning">
                {t("sshKeys.unreadable", {
                  count: unreadable.length,
                  numbers: unreadable.join(", "),
                })}
              </p>
            )}
            {data.keys.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("sshKeys.noKeys")}
              </p>
            ) : (
              <ul className="flex flex-col divide-y">
                {data.keys.map((key, index) => (
                  // Two lines of the file may hold the same key.
                  <KeyRow
                    key={`${key.fingerprint} ${index}`}
                    sshKey={key}
                    busy={remove.isPending}
                    onRemove={() => {
                      setTarget(key);
                      setConfirming(true);
                    }}
                  />
                ))}
              </ul>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => setAdding(true)}
              data-testid="ssh-key-add"
            >
              <Plus data-icon="inline-start" />
              {t("sshKeys.add")}
            </Button>
          </>
        )}

        <AddKeySheet open={adding} onOpenChange={setAdding} />

        <ConfirmationModal
          isOpen={confirming}
          onClose={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            if (!target) return;
            remove.mutate(target.fingerprint, {
              onSuccess: () => toast({ title: t("sshKeys.removed") }),
            });
          }}
          title={t("sshKeys.removeTitle")}
          confirmLabel={t("sshKeys.remove")}
          message={
            target && (
              <div className="flex flex-col gap-2">
                <p className="break-all">
                  {target.comment || t("sshKeys.noComment")}
                </p>
                <p className="font-mono text-xs break-all">
                  {target.fingerprint}
                </p>
                {data && isLastKey(data.keys, target.fingerprint) && (
                  <p className="font-medium text-foreground">
                    {unreadable.length > 0
                      ? t("sshKeys.lastReadableKey")
                      : t("sshKeys.lastKey")}
                  </p>
                )}
              </div>
            )
          }
        />
      </CardContent>
    </Card>
  );
}

function KeyRow({
  sshKey,
  busy,
  onRemove,
}: {
  sshKey: SshKey;
  busy: boolean;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  const name = sshKey.comment || t("sshKeys.noComment");

  return (
    <li className="flex flex-col gap-1 py-3 text-sm first:pt-0">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div
            className={
              sshKey.comment
                ? "font-medium break-all"
                : "text-muted-foreground italic"
            }
          >
            {name}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
            <span className="break-all">{sshKey.type}</span>
            {sshKey.bits !== null && (
              <span>{t("sshKeys.bits", { bits: sshKey.bits })}</span>
            )}
            {sshKey.options && (
              <Badge variant="outline">{t("sshKeys.options")}</Badge>
            )}
            {sshKey.cert_authority && (
              <Badge variant="warning">{t("sshKeys.certAuthority")}</Badge>
            )}
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          aria-label={t("sshKeys.removeNamed", {
            name: sshKey.comment || sshKey.fingerprint,
          })}
          onClick={onRemove}
        >
          {t("sshKeys.remove")}
        </Button>
      </div>
      <div className="flex items-center gap-1 text-muted-foreground">
        <code className="min-w-0 font-mono text-xs break-all select-all">
          {sshKey.fingerprint}
        </code>
        <CopyButton value={sshKey.fingerprint} />
      </div>
      {sshKey.options && (
        <p className="text-xs text-muted-foreground">
          {t("sshKeys.optionsNote")}
        </p>
      )}
      {sshKey.cert_authority && (
        <p className="text-xs text-muted-foreground">
          {t("sshKeys.certAuthorityNote")}
        </p>
      )}
    </li>
  );
}

/**
 * The form, in a sheet like the certificate's: adding a key is occasional, and
 * the card stays about which keys there are.
 */
function AddKeySheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const add = useAddSshKeyMutation();
  const key = useKeyText();

  // What the board refused. No answer at all is not a refusal: that one is a
  // toast, which says that the key may have been added.
  const refusal = add.error && !isUnanswered(add.error) ? add.error : null;

  const close = () => {
    if (!add.isPending) add.reset();
    key.clear();
    onOpenChange(false);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const line = key.checked();
    if (line === null) return;
    add.mutate(line, {
      onSuccess: ({ added }) => {
        close();
        toast({ title: t(added ? "sshKeys.added" : "sshKeys.already") });
      },
    });
  };

  return (
    <Sheet open={open} onOpenChange={(next) => !next && close()}>
      <SheetContent className="w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{t("sshKeys.addTitle")}</SheetTitle>
        </SheetHeader>
        <form
          className="flex flex-1 flex-col overflow-y-auto"
          onSubmit={submit}
        >
          <div className="flex flex-col gap-3 px-4">
            <p className="text-sm text-muted-foreground">
              {t("sshKeys.intro")}
            </p>
            <KeyTextInput
              value={key}
              onTake={() => {
                if (add.isError) add.reset();
              }}
              refusal={
                refusal && (
                  <>
                    <p className="font-medium">{t("sshKeys.addFailed")}</p>
                    <p className="break-words">{bmcdMessage(refusal)}</p>
                  </>
                )
              }
            />
          </div>
          <SheetFooter className="flex-row">
            <Button type="submit" disabled={add.isPending}>
              {t("sshKeys.submit")}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
