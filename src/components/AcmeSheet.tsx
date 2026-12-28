import { FileUp } from "lucide-react";
import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  type AcmeFormProblem,
  acmeRequest,
  type EabChoice,
  type TlsAcme,
} from "@/lib/api/acme";
import { bmcdMessage } from "@/lib/api/bmcdMessage";
import { isUnanswered } from "@/lib/api/requestTimeout";
import { useSetAcmeMutation } from "@/lib/api/set";

/** The daemon takes 128 KB in all. */
const MAX_FILE_BYTES = 128 * 1024;

const PROBLEMS = {
  url: "acme.problems.url",
  ca: "acme.problems.ca",
  privateKey: "acme.problems.privateKey",
  eabHalf: "acme.problems.eabHalf",
  eabMoved: "acme.problems.eabMoved",
  replace: "acme.problems.replace",
  unreadableFile: "acme.fileFailed",
} as const;

type Problem = AcmeFormProblem | "unreadableFile";

/** The control to go to for each problem. */
const FIELD: Record<Problem, string> = {
  url: "acme-url",
  ca: "acme-ca",
  privateKey: "acme-ca",
  unreadableFile: "acme-ca",
  eabHalf: "acme-key-id",
  eabMoved: "acme-eab-keep",
  replace: "acme-replace",
};

const CHOICES = [
  { value: "keep", label: "acme.eabKeep" },
  { value: "replace", label: "acme.eabReplace" },
  { value: "remove", label: "acme.eabRemove" },
] as const;

/**
 * The settings of automatic certificates.
 *
 * The EAB key is read from its box only when the form is sent. It is never in
 * React's state, so it is never written into the page as an attribute, and the
 * box goes away with the sheet.
 */
export default function AcmeSheet({
  open,
  onOpenChange,
  state,
  installed,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: TlsAcme;
  installed: boolean;
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const save = useSetAcmeMutation();
  const file = useRef<HTMLInputElement>(null);
  const hmac = useRef<HTMLInputElement>(null);

  const [directoryUrl, setDirectoryUrl] = useState(state.directory_url ?? "");
  const [caBundle, setCaBundle] = useState(state.ca_bundle ?? "");
  const [names, setNames] = useState(state.names.join("\n"));
  const [eabChoice, setEabChoice] = useState<EabChoice>("keep");
  const [keyId, setKeyId] = useState("");
  const [replaceInstalled, setReplaceInstalled] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const stored = state.eab_key_id;
  const newKey = stored === null || eabChoice === "replace";

  // What the board refused. No answer at all is not a refusal: that one is a
  // toast, which says that the change may have applied.
  const refusal = save.error && !isUnanswered(save.error) ? save.error : null;

  const changed = () => {
    setProblem(null);
    if (save.isError) save.reset();
  };

  // A private key leaves the box the moment it arrives.
  const takeCa = (value: string) => {
    changed();
    const secret = value.includes("PRIVATE KEY");
    setCaBundle(secret ? "" : value);
    if (secret) setProblem("privateKey");
  };

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const chosen = input.files?.[0];
    if (!chosen) return;
    try {
      takeCa(await chosen.slice(0, MAX_FILE_BYTES).text());
    } catch {
      setProblem("unreadableFile");
    }
    // So that choosing the same file again is a change.
    input.value = "";
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const made = acmeRequest(
      {
        directoryUrl,
        caBundle,
        names,
        eabChoice,
        keyId,
        hmacKey: hmac.current?.value ?? "",
        replaceInstalled,
      },
      state,
      installed
    );
    if ("problem" in made) {
      setProblem(made.problem);
      document.getElementById(FIELD[made.problem])?.focus();
      return;
    }
    setProblem(null);
    save.mutate(made.request, {
      onSuccess: () => {
        onOpenChange(false);
        onSaved();
      },
    });
  };

  const invalid = (id: string) => ({
    "aria-invalid": problem !== null && FIELD[problem] === id,
    "aria-describedby":
      problem !== null && FIELD[problem] === id ? "acme-problem" : undefined,
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>
            {t(state.enabled ? "acme.editTitle" : "acme.onTitle")}
          </SheetTitle>
        </SheetHeader>
        <form
          className="flex flex-1 flex-col overflow-y-auto"
          onSubmit={submit}
          noValidate
        >
          <div className="flex flex-col gap-4 px-4">
            <p className="text-sm text-muted-foreground">
              {t("acme.intro")} {t("acme.port80")}
            </p>

            <Field>
              <FieldLabel htmlFor="acme-url">{t("acme.urlField")}</FieldLabel>
              <Input
                id="acme-url"
                name="acme-url"
                type="url"
                inputMode="url"
                placeholder="https://ca.example/acme/acme/directory"
                spellCheck={false}
                autoCapitalize="none"
                autoComplete="off"
                value={directoryUrl}
                {...invalid("acme-url")}
                aria-describedby={
                  problem === "url"
                    ? "acme-url-hint acme-problem"
                    : "acme-url-hint"
                }
                onChange={(e) => {
                  changed();
                  setDirectoryUrl(e.target.value);
                }}
              />
              <p id="acme-url-hint" className="text-xs text-muted-foreground">
                {t("acme.urlHint")}
              </p>
            </Field>

            <Field>
              <FieldLabel htmlFor="acme-ca">{t("acme.caField")}</FieldLabel>
              <Textarea
                id="acme-ca"
                name="acme-ca"
                className="max-h-48 min-h-28 font-mono text-xs break-all"
                placeholder="-----BEGIN CERTIFICATE-----"
                spellCheck={false}
                autoCapitalize="none"
                value={caBundle}
                {...invalid("acme-ca")}
                onChange={(e) => takeCa(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit! self-start"
                onClick={() => file.current?.click()}
              >
                <FileUp data-icon="inline-start" />
                {t("acme.caFile")}
              </Button>
              <input
                ref={file}
                type="file"
                accept=".pem,.crt,.cer"
                className="hidden"
                onChange={(e) => void chooseFile(e)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="acme-names">
                {t("acme.namesField")}
              </FieldLabel>
              <Textarea
                id="acme-names"
                name="acme-names"
                className="min-h-16 font-mono text-xs"
                spellCheck={false}
                autoCapitalize="none"
                value={names}
                aria-describedby="acme-names-hint"
                onChange={(e) => {
                  changed();
                  setNames(e.target.value);
                }}
              />
              <p id="acme-names-hint" className="text-xs text-muted-foreground">
                {t("acme.namesHint")}
              </p>
            </Field>

            <fieldset className="flex flex-col gap-3">
              <legend className="mb-2 text-sm font-medium">
                {t("acme.eabLegend")}
              </legend>
              {stored !== null &&
                CHOICES.map(({ value, label }) => (
                  <label key={value} className="flex items-start gap-2 text-sm">
                    <input
                      id={`acme-eab-${value}`}
                      type="radio"
                      name="acme-eab"
                      className="mt-0.5 size-4 shrink-0 accent-primary"
                      checked={eabChoice === value}
                      onChange={() => {
                        changed();
                        setEabChoice(value);
                      }}
                    />
                    <span className="break-all">
                      {t(label, { id: stored })}
                    </span>
                  </label>
                ))}
              {newKey && (
                <>
                  <Field>
                    <FieldLabel htmlFor="acme-key-id">
                      {t("acme.keyId")}
                    </FieldLabel>
                    <Input
                      id="acme-key-id"
                      name="acme-key-id"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoComplete="off"
                      value={keyId}
                      {...invalid("acme-key-id")}
                      onChange={(e) => {
                        changed();
                        setKeyId(e.target.value);
                      }}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="acme-hmac">
                      {t("acme.hmacKey")}
                    </FieldLabel>
                    <Input
                      ref={hmac}
                      id="acme-hmac"
                      name="acme-hmac"
                      type="password"
                      // Not the sign-in password: keep password managers out.
                      autoComplete="new-password"
                      spellCheck={false}
                      aria-describedby="acme-hmac-hint"
                      onChange={changed}
                    />
                    <p
                      id="acme-hmac-hint"
                      className="text-xs text-muted-foreground"
                    >
                      {t("acme.hmacHint")}
                    </p>
                  </Field>
                </>
              )}
            </fieldset>

            {installed && (
              <label className="flex items-start gap-2 text-sm">
                <input
                  id="acme-replace"
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                  checked={replaceInstalled}
                  {...invalid("acme-replace")}
                  onChange={(e) => {
                    changed();
                    setReplaceInstalled(e.target.checked);
                  }}
                />
                <span>{t("acme.replace")}</span>
              </label>
            )}

            <p className="text-sm text-muted-foreground">
              {t("acme.browserNote")}
            </p>

            {problem && (
              <p
                id="acme-problem"
                role="alert"
                className="text-sm text-destructive"
              >
                {t(PROBLEMS[problem])}
              </p>
            )}
            {!problem && refusal && (
              <div
                role="alert"
                className="flex flex-col gap-1 text-sm text-destructive"
                data-testid="acme-refusal"
              >
                <p className="font-medium">{t("acme.saveFailed")}</p>
                <p className="break-words">{bmcdMessage(refusal)}</p>
              </div>
            )}
          </div>
          <SheetFooter className="flex-row">
            <Button type="submit" disabled={save.isPending}>
              {t(state.enabled ? "acme.save" : "acme.turnOn")}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
