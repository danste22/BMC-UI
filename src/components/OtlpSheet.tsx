import { FileUp, Plus, X } from "lucide-react";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";

import LoadingButton from "@/components/LoadingButton";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { bmcdMessage } from "@/lib/api/bmcdMessage";
import { useReadOtlp } from "@/lib/api/get";
import {
  type HeaderChoice,
  headerInPlainText,
  holdsRequest,
  keepsCaForAnotherHost,
  type Otlp,
  OTLP_MAX_HEADERS,
  type OtlpProblem,
  otlpRequest,
  type OtlpSettings,
  sameSettings,
  willDropHeaders,
} from "@/lib/api/otlp";
import { isUnanswered } from "@/lib/api/requestTimeout";
import { useSetOtlpMutation } from "@/lib/api/set";

/** The daemon takes 64 KB of CA certificate. */
const MAX_FILE_BYTES = 64 * 1024;

const EXAMPLE_COLLECTOR = "http://collector.example.com:4318/v1/logs";
const EXAMPLE_VICTORIA =
  "http://logs.example.com:9428/insert/opentelemetry/v1/logs";

const PROBLEMS = {
  url: "otlp.problems.url",
  userInfo: "otlp.problems.userInfo",
  privateKey: "otlp.problems.privateKey",
  headerHalf: "otlp.problems.headerHalf",
  headerName: "otlp.problems.headerName",
  headerTwice: "otlp.problems.headerTwice",
  unreadableFile: "otlp.fileFailed",
} as const;

type Problem = OtlpProblem | "unreadableFile";

const CHOICES = [
  { value: "keep", label: "otlp.headersKeep" },
  { value: "replace", label: "otlp.headersReplace" },
  { value: "remove", label: "otlp.headersRemove" },
] as const;

/** The control to go to for a problem. */
function fieldOf(problem: Problem, row: number): string {
  if (problem === "url" || problem === "userInfo") return "otlp-endpoint";
  if (problem === "privateKey" || problem === "unreadableFile") {
    return "otlp-ca";
  }
  return `otlp-header-name-${row}`;
}

/**
 * The settings of log export.
 *
 * A header value is read from its box only when the form is sent. It is never
 * in React's state, so it is never written into the page as an attribute, and
 * the boxes go away with the sheet.
 */
export default function OtlpSheet({
  open,
  onOpenChange,
  state,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: Otlp;
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const save = useSetOtlpMutation();
  const read = useReadOtlp();
  const file = useRef<HTMLInputElement>(null);
  /** The value boxes, by row. */
  const values = useRef(new Map<number, HTMLInputElement>());

  // The settings the form was filled from. The board's may move meanwhile, and
  // the form does not shift under the hands of who fills it.
  const [base, setBase] = useState(state);
  /** What the board has instead, when Save found it changed. */
  const [conflict, setConflict] = useState<Otlp | null>(null);
  const loadButton = useRef<HTMLButtonElement>(null);
  /** Save is reading the settings, or storing them. */
  const [busy, setBusy] = useState(false);
  const [readError, setReadError] = useState<Error | null>(null);
  /** The last request that got no answer, without the header values. */
  const unanswered = useRef<OtlpSettings | null>(null);

  const [enabled, setEnabled] = useState(
    state.endpoint === null ? true : state.enabled
  );
  const [endpoint, setEndpoint] = useState(state.endpoint ?? "");
  const [caText, setCaText] = useState("");
  const [caRemoved, setCaRemoved] = useState(false);
  const [choice, setChoice] = useState<HeaderChoice>("keep");
  const [rows, setRows] = useState([{ id: 0, name: "" }]);
  const nextRow = useRef(1);
  const [includeKernel, setIncludeKernel] = useState(state.include_kernel);
  const [problem, setProblem] = useState<{ is: Problem; field: string } | null>(
    null
  );

  const stored = base.header_names;
  const newHeaders = stored.length === 0 || choice === "replace";
  const caStored = base.ca_certificate !== null && !caRemoved;
  // What a save would now act on.
  const current = conflict ?? base;

  const server = {
    endpoint,
    caText,
    caRemoved,
    headerChoice: choice,
  };
  const dropped = willDropHeaders(server, current);
  const plainText = headerInPlainText(
    { ...server, headerNames: rows.map((row) => row.name) },
    current
  );
  // A CA typed or removed here is what will be sent, so nothing stays.
  const caStays =
    !caRemoved &&
    (base.ca_certificate !== null || caText.trim() === "") &&
    keepsCaForAnotherHost({ endpoint, caText: "", caRemoved: false }, current);

  // What the board refused. No answer at all is not a refusal: that one is a
  // toast, which says that the change may have applied.
  const refusal = save.error && !isUnanswered(save.error) ? save.error : null;

  const changed = () => {
    setProblem(null);
    setReadError(null);
    if (save.isError) save.reset();
  };

  useEffect(() => {
    if (conflict) loadButton.current?.focus();
  }, [conflict]);

  // Start again from what the board has, dropping what was typed.
  const load = (next: Otlp) => {
    flushSync(() => {
      changed();
      setConflict(null);
      setBase(next);
      setEnabled(next.endpoint === null ? true : next.enabled);
      setEndpoint(next.endpoint ?? "");
      setCaText("");
      setCaRemoved(false);
      setChoice("keep");
      // A new row, so its boxes are new and empty.
      setRows([{ id: nextRow.current++, name: "" }]);
      setIncludeKernel(next.include_kernel);
    });
    unanswered.current = null;
    document.getElementById("otlp-endpoint")?.focus();
  };

  // A private key leaves the box the moment it arrives.
  const takeCa = (value: string) => {
    changed();
    const secret = value.includes("PRIVATE KEY");
    setCaText(secret ? "" : value);
    if (secret) setProblem({ is: "privateKey", field: "otlp-ca" });
  };

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const chosen = input.files?.[0];
    if (!chosen) return;
    try {
      takeCa(await chosen.slice(0, MAX_FILE_BYTES).text());
    } catch {
      setProblem({ is: "unreadableFile", field: "otlp-ca" });
    }
    // So that choosing the same file again is a change.
    input.value = "";
  };

  // Save, unless the board no longer has `expected`.
  const store = async (expected: Otlp) => {
    if (busy) return;
    const made = otlpRequest(
      {
        enabled,
        endpoint,
        caText,
        caRemoved,
        headerChoice: choice,
        headers: rows.map((row) => ({
          name: row.name,
          value: values.current.get(row.id)?.value ?? "",
        })),
        includeKernel,
      },
      base
    );
    if ("problem" in made) {
      const field = fieldOf(made.problem, rows[made.row ?? 0]?.id ?? 0);
      setProblem({ is: made.problem, field });
      document.getElementById(field)?.focus();
      return;
    }
    changed();
    setBusy(true);
    let now: Otlp;
    try {
      now = await read();
    } catch (error) {
      setReadError(error as Error);
      setBusy(false);
      return;
    }
    const own =
      unanswered.current !== null && holdsRequest(now, unanswered.current);
    if (!own && !sameSettings(expected, now)) {
      setConflict(now);
      setBusy(false);
      return;
    }
    setConflict(null);
    const { headers, ...rest } = made.request;
    save.mutate(made.request, {
      onSuccess: () => {
        // The request held the header values.
        save.reset();
        onOpenChange(false);
        onSaved();
      },
      onError: (error) => {
        if (!isUnanswered(error)) return;
        unanswered.current = {
          ...rest,
          // The names only.
          ...(headers && {
            headers: Object.fromEntries(
              Object.keys(headers).map((name) => [name, ""])
            ),
          }),
        };
      },
      onSettled: () => setBusy(false),
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void store(base);
  };

  const invalid = (id: string) => ({
    "aria-invalid": problem?.field === id,
    "aria-describedby": problem?.field === id ? "otlp-problem" : undefined,
  });

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        // Open until the board has answered, or a refusal would be lost.
        if (!next && busy) return;
        if (!next) save.reset();
        onOpenChange(next);
      }}
    >
      <SheetContent className="w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{t("otlp.title")}</SheetTitle>
        </SheetHeader>
        <form
          className="flex flex-1 flex-col overflow-y-auto"
          onSubmit={submit}
          noValidate
        >
          <div className="flex flex-col gap-4 px-4">
            <Field orientation="horizontal">
              <Switch
                id="otlp-enabled"
                checked={enabled}
                onCheckedChange={(on) => {
                  changed();
                  setEnabled(on);
                }}
              />
              <FieldContent>
                <FieldLabel htmlFor="otlp-enabled">
                  {t("otlp.enable")}
                </FieldLabel>
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="otlp-endpoint">
                {t("otlp.endpoint")}
              </FieldLabel>
              <Input
                id="otlp-endpoint"
                name="otlp-endpoint"
                type="url"
                inputMode="url"
                placeholder={EXAMPLE_COLLECTOR}
                spellCheck={false}
                autoCapitalize="none"
                autoComplete="off"
                value={endpoint}
                aria-invalid={problem?.field === "otlp-endpoint"}
                aria-describedby={
                  problem?.field === "otlp-endpoint"
                    ? "otlp-endpoint-hint otlp-problem"
                    : "otlp-endpoint-hint"
                }
                onChange={(e) => {
                  changed();
                  setEndpoint(e.target.value);
                }}
              />
              <div
                id="otlp-endpoint-hint"
                className="flex flex-col gap-1 text-xs text-muted-foreground"
              >
                <p>
                  {t("otlp.exampleCollector")}{" "}
                  <code className="break-all">{EXAMPLE_COLLECTOR}</code>
                </p>
                <p>
                  {t("otlp.exampleVictoria")}{" "}
                  <code className="break-all">{EXAMPLE_VICTORIA}</code>
                </p>
                <p>{t("otlp.secretsNote")}</p>
              </div>
            </Field>

            <Field>
              {caStored ? (
                <>
                  <p className="text-sm font-medium">{t("otlp.caField")}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-muted-foreground">
                      {t("otlp.caStored")}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-fit!"
                      id="otlp-ca-remove"
                      data-testid="otlp-ca-remove"
                      onClick={() => {
                        // This button goes away: on to what takes its place.
                        flushSync(() => {
                          changed();
                          setCaRemoved(true);
                        });
                        document.getElementById("otlp-ca")?.focus();
                      }}
                    >
                      {t("otlp.caRemove")}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <FieldLabel htmlFor="otlp-ca">{t("otlp.caField")}</FieldLabel>
                  <Textarea
                    id="otlp-ca"
                    name="otlp-ca"
                    className="max-h-48 min-h-24 font-mono text-xs break-all"
                    placeholder="-----BEGIN CERTIFICATE-----"
                    spellCheck={false}
                    autoCapitalize="none"
                    value={caText}
                    {...invalid("otlp-ca")}
                    onChange={(e) => takeCa(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t("otlp.caHint")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-fit!"
                      onClick={() => file.current?.click()}
                    >
                      <FileUp data-icon="inline-start" />
                      {t("otlp.caFile")}
                    </Button>
                    {caRemoved && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="w-fit!"
                        onClick={() => {
                          flushSync(() => {
                            changed();
                            setCaText("");
                            setCaRemoved(false);
                          });
                          document.getElementById("otlp-ca-remove")?.focus();
                        }}
                      >
                        {t("otlp.caKeep")}
                      </Button>
                    )}
                  </div>
                  <input
                    ref={file}
                    type="file"
                    accept=".pem,.crt,.cer"
                    className="hidden"
                    onChange={(e) => void chooseFile(e)}
                  />
                </>
              )}
              {caStays && (
                <p role="status" className="text-sm font-medium text-warning">
                  {t("otlp.caOtherHost")}
                </p>
              )}
            </Field>

            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="mb-2 text-sm font-medium">
                {t("otlp.headers")}
              </legend>
              {stored.length > 0 && (
                <>
                  <p className="text-sm break-all text-muted-foreground">
                    {t("otlp.headersStored", { names: stored.join(", ") })}
                  </p>
                  {CHOICES.map(({ value, label }) => (
                    <label
                      key={value}
                      className="flex items-start gap-2 text-sm"
                    >
                      <input
                        type="radio"
                        name="otlp-headers"
                        value={value}
                        className="mt-0.5 size-4 shrink-0 accent-primary"
                        checked={choice === value}
                        onChange={() => {
                          changed();
                          setChoice(value);
                        }}
                      />
                      <span>{t(label)}</span>
                    </label>
                  ))}
                </>
              )}
              {newHeaders && (
                <>
                  {rows.map((row, index) => (
                    <div key={row.id} className="flex items-end gap-2">
                      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
                        <Field className="min-w-0 sm:flex-1">
                          <FieldLabel htmlFor={`otlp-header-name-${row.id}`}>
                            {t("otlp.headerName")}
                          </FieldLabel>
                          <Input
                            id={`otlp-header-name-${row.id}`}
                            name={`otlp-header-name-${row.id}`}
                            placeholder="Authorization"
                            spellCheck={false}
                            autoCapitalize="none"
                            autoComplete="off"
                            value={row.name}
                            {...invalid(`otlp-header-name-${row.id}`)}
                            onChange={(e) => {
                              changed();
                              const name = e.target.value;
                              setRows((all) =>
                                all.map((r) =>
                                  r.id === row.id ? { ...r, name } : r
                                )
                              );
                            }}
                          />
                        </Field>
                        <Field className="min-w-0 sm:flex-1">
                          <FieldLabel htmlFor={`otlp-header-value-${row.id}`}>
                            {t("otlp.headerValue")}
                          </FieldLabel>
                          <Input
                            ref={(box) => {
                              if (box) values.current.set(row.id, box);
                              else values.current.delete(row.id);
                            }}
                            id={`otlp-header-value-${row.id}`}
                            name={`otlp-header-value-${row.id}`}
                            type="password"
                            // Not the sign-in password: keep password managers out.
                            autoComplete="new-password"
                            spellCheck={false}
                            onChange={changed}
                          />
                        </Field>
                      </div>
                      {rows.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={t("otlp.headerDrop", {
                            number: index + 1,
                          })}
                          onClick={() => {
                            changed();
                            setRows((all) =>
                              all.filter((r) => r.id !== row.id)
                            );
                          }}
                        >
                          <X aria-hidden />
                        </Button>
                      )}
                    </div>
                  ))}
                  {rows.length < OTLP_MAX_HEADERS && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-fit! self-start"
                      data-testid="otlp-header-add"
                      onClick={() => {
                        changed();
                        const id = nextRow.current++;
                        setRows((all) => [...all, { id, name: "" }]);
                      }}
                    >
                      <Plus data-icon="inline-start" />
                      {t("otlp.headerAdd")}
                    </Button>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {t("otlp.headerHint")}
                  </p>
                </>
              )}
              {dropped && (
                <p role="status" className="text-sm font-medium text-warning">
                  {t("otlp.headersDropped")}
                </p>
              )}
              {plainText && (
                <p role="status" className="text-sm font-medium text-warning">
                  {t("otlp.plainText")}
                </p>
              )}
            </fieldset>

            <Field orientation="horizontal">
              <Switch
                id="otlp-kernel"
                checked={includeKernel}
                onCheckedChange={(on) => {
                  changed();
                  setIncludeKernel(on);
                }}
              />
              <FieldContent>
                <FieldLabel htmlFor="otlp-kernel">
                  {t("otlp.kernel")}
                </FieldLabel>
              </FieldContent>
            </Field>

            {problem && (
              <p
                id="otlp-problem"
                role="alert"
                className="text-sm text-destructive"
              >
                {t(PROBLEMS[problem.is])}
              </p>
            )}
            {conflict && (
              <div
                role="alert"
                className="flex flex-col gap-2 text-sm"
                data-testid="otlp-conflict"
              >
                <p className="font-medium text-warning">
                  {t("otlp.changedMeanwhile")}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    ref={loadButton}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-fit!"
                    disabled={busy}
                    data-testid="otlp-load"
                    onClick={() => load(conflict)}
                  >
                    {t("otlp.loadNew")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-fit!"
                    disabled={busy}
                    data-testid="otlp-save-anyway"
                    onClick={() => void store(conflict)}
                  >
                    {t("otlp.saveAnyway")}
                  </Button>
                </div>
              </div>
            )}
            {!problem && readError && (
              <div
                role="alert"
                className="flex flex-col gap-1 text-sm text-destructive"
              >
                <p className="font-medium">{t("otlp.saveFailed")}</p>
                <p className="break-words">
                  {t("otlp.readFailed")} {bmcdMessage(readError)}
                </p>
              </div>
            )}
            {!problem && refusal && (
              <div
                role="alert"
                className="flex flex-col gap-1 text-sm text-destructive"
                data-testid="otlp-refusal"
              >
                <p className="font-medium">{t("otlp.saveFailed")}</p>
                <p className="break-words">{bmcdMessage(refusal)}</p>
              </div>
            )}
          </div>
          <SheetFooter className="flex-row">
            <LoadingButton
              type="submit"
              isLoading={busy}
              data-testid="otlp-save"
            >
              {t("ui.save")}
            </LoadingButton>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
