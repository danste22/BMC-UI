import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useTranslation } from "react-i18next";

import ConfirmationModal from "@/components/ConfirmationModal";
import KeyTextInput from "@/components/KeyTextInput";
import PasswordFields, { NO_PASSWORDS } from "@/components/PasswordFields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { useKeyText } from "@/hooks/useKeyText";
import {
  type Action,
  addStep,
  type BoardRead,
  createRunGate,
  createRunStore,
  isSettled,
  type JoinedKey,
  joinKeys,
  notDone,
  type Outcome,
  passwordStep,
  planRemoval,
  readBoard,
  type RemovalPlan,
  removalSteps,
  type Run,
  runOnBoards,
  selectedBoards,
  type Step,
} from "@/lib/api/fleetAccess";
import { passwordRules } from "@/lib/api/passwordChange";

import { boardApi } from "./boardApi";
import { boardLabel, type FleetBoard } from "./config";

const LOADING: BoardRead = { state: "loading" };

// Outside the component: leaving the page does not stop a run, and its
// results are shown when the page is opened again.
const gate = createRunGate();
const store = createRunStore();

/**
 * SSH keys and the password, on every board at once.
 *
 * Nothing here goes through react-query: a mutation would keep the password it
 * was given, and this page needs nothing from a cache.
 */
export default function AccessPage({ boards }: { boards: FleetBoard[] }) {
  const { t } = useTranslation();
  const [apis] = useState(
    () => new Map(boards.map((board) => [board.id, boardApi(board)]))
  );
  const [reads, setReads] = useState<Record<string, BoardRead>>({});
  // Beside the old values: a board that is read again keeps showing them.
  const [reading, setReading] = useState<ReadonlySet<string>>(
    () => new Set(apis.keys())
  );
  const selected = selectedBoards(
    useSyncExternalStore(store.subscribe, store.selection),
    boards.map((b) => b.id)
  );
  const runs = useSyncExternalStore(store.subscribe, store.runs);
  const [passwords, setPasswords] = useState(NO_PASSWORDS);
  const key = useKeyText();
  // Kept while the dialog closes, so that its words do not vanish first.
  const [removing, setRemoving] = useState<{
    plan: RemovalPlan;
    comments: string[];
    opener: Element | null;
  } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const busy = useSyncExternalStore(gate.subscribe, gate.busy);
  // Where the keyboard was when the last run was asked for.
  const lostFocus = useRef<Element | null>(null);
  // Only the latest read of a board counts.
  const latest = useRef(new Map<string, number>());

  const nameOf = (id: string) => {
    const board = boards.find((b) => b.id === id);
    return board ? boardLabel(board) : id;
  };
  const names = (ids: string[]) => ids.map(nameOf).join(", ");

  const read = useCallback(
    (id: string) => {
      const api = apis.get(id);
      if (!api) return;
      const ticket = (latest.current.get(id) ?? 0) + 1;
      latest.current.set(id, ticket);
      setReading((ids) => new Set(ids).add(id));
      void readBoard(api).then((result) => {
        if (latest.current.get(id) === ticket) {
          setReads((all) => ({ ...all, [id]: result }));
          setReading((ids) => new Set([...ids].filter((i) => i !== id)));
        }
      });
    },
    [apis]
  );

  useEffect(() => {
    const readAll = () => {
      for (const id of apis.keys()) read(id);
    };
    readAll();
    // A run may have been started before the page was left and opened again.
    return gate.subscribe(() => {
      if (!gate.busy()) readAll();
    });
  }, [apis, read]);

  const readOf = (id: string) => reads[id] ?? LOADING;

  /** With no board selected there is no board left to do. */
  const select = (ids: string[]) => {
    store.select(ids);
    if (ids.length === 0) setPasswords(NO_PASSWORDS);
  };

  const run = async (
    action: Action,
    steps: [string, Step][],
    fingerprint?: string,
    /** Where the keyboard was when the run was asked for. */
    origin: Element | null = keyboardPlace(document.activeElement)
  ) => {
    if (steps.length === 0 || !gate.begin()) return;
    const ids = steps.map(([id]) => id);
    store.start(action, ids, fingerprint);
    try {
      const results = await runOnBoards(steps, (id, outcome) => {
        store.report(action, id, outcome);
        // What the board holds now; after no answer, what it may hold.
        if (outcome.kind !== "skipped") read(id);
      });
      const left = notDone(ids, results);
      // Kept outside the page: a run that ends after it was left counts too.
      if (left.length > 0) store.select(left);
      else if (action === "add") key.clear();
      else if (action === "password") setPasswords(NO_PASSWORDS);
    } finally {
      lostFocus.current = origin;
      gate.end();
    }
  };

  // Once the run is over and the boards are read again: the controls are then
  // enabled, and what the run removed is gone.
  const settled = !busy && reading.size === 0;
  useEffect(() => {
    if (!settled || !lostFocus.current) return;
    const timer = setTimeout(() => {
      giveFocusBack(lostFocus.current);
      lostFocus.current = null;
    }, 150);
    return () => clearTimeout(timer);
  }, [settled]);

  const add = (event: FormEvent) => {
    event.preventDefault();
    const line = key.checked();
    if (line === null) return;
    void run(
      "add",
      selected.map((id) => [id, addStep(readOf(id), apis.get(id)!, line)])
    );
  };

  const rules = passwordRules(
    passwords.current,
    passwords.next,
    passwords.again
  );
  const change = (event: FormEvent) => {
    event.preventDefault();
    if (!rules.canChange) return;
    const both = { current: passwords.current, next: passwords.next };
    void run(
      "password",
      selected.map((id) => [id, passwordStep(readOf(id), apis.get(id)!, both)])
    );
  };

  const keys = joinKeys(boards.map((b) => [b.id, readOf(b.id)]));
  const unread = boards
    .map((b) => b.id)
    .filter((id) => readOf(id).state !== "ready");
  const holders = (row: JoinedKey) =>
    selected.filter((id) => row.on.includes(id));
  const none = selected.length === 0;
  const stillReading = selected.some((id) => reading.has(id));
  const noneAnswered = boards.every((b) => readOf(b.id).state === "noAnswer");

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>{t("fleetAccess.boards")}</CardTitle>
          <CardDescription>{t("fleetAccess.boardsHint")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {noneAnswered && (
            <p role="alert" className="text-sm text-warning">
              {t("fleetAccess.noneAnswered")}
            </p>
          )}
          <ul className="flex flex-col gap-2">
            {boards.map((board) => {
              const state = readOf(board.id);
              const unreadable =
                state.state === "ready" ? state.unreadable : [];
              return (
                <li key={board.id}>
                  <Field orientation="horizontal" className="items-start">
                    <Checkbox
                      id={`access-board-${board.id}`}
                      className="mt-0.5"
                      checked={selected.includes(board.id)}
                      disabled={busy}
                      onCheckedChange={(checked) =>
                        select(
                          checked
                            ? [...selected, board.id]
                            : selected.filter((id) => id !== board.id)
                        )
                      }
                    />
                    <FieldLabel
                      htmlFor={`access-board-${board.id}`}
                      className="block min-w-0"
                    >
                      <span className="mr-2 font-medium">
                        {boardLabel(board)}
                      </span>
                      <span className="font-normal text-muted-foreground">
                        {t(`fleetAccess.state.${state.state}`)}
                        {state.state === "failed" && ` ${state.message}`}
                        {unreadable.length > 0 &&
                          ` · ${t("sshKeys.unreadable", {
                            count: unreadable.length,
                            numbers: unreadable.join(", "),
                          })}`}
                      </span>
                    </FieldLabel>
                  </Field>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => select(boards.map((b) => b.id))}
            >
              {t("fleetAccess.selectAll")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => select([])}
            >
              {t("fleetAccess.selectNone")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => {
                for (const board of boards) read(board.id);
              }}
            >
              {t("fleetAccess.readAgain")}
            </Button>
          </div>
          {busy && (
            <p role="status" className="text-sm text-muted-foreground">
              {t("fleetAccess.running")}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("sshKeys.title")}</CardTitle>
          <CardDescription>{t("sshKeys.intro")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {unread.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {t("fleetAccess.notCounted", { boards: names(unread) })}
            </p>
          )}
          {none && keys.length > 0 && <SelectOne />}
          {keys.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t("sshKeys.noKeys")}
            </p>
          ) : (
            <ul className="flex flex-col divide-y">
              {keys.map((row) => (
                <li
                  key={row.fingerprint}
                  className="flex flex-col gap-1 py-3 text-sm first:pt-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {row.variants.map((variant, index) => (
                        <div
                          key={index}
                          className="flex flex-wrap items-center gap-x-2"
                        >
                          <span
                            className={
                              variant.comment
                                ? "font-medium break-all"
                                : "text-muted-foreground italic"
                            }
                          >
                            {variant.comment || t("sshKeys.noComment")}
                          </span>
                          {variant.options && (
                            <Badge variant="outline">
                              {t("sshKeys.options")}
                            </Badge>
                          )}
                          {variant.certAuthority && (
                            <Badge variant="warning">
                              {t("sshKeys.certAuthority")}
                            </Badge>
                          )}
                          {row.variants.length > 1 && (
                            <span className="text-muted-foreground">
                              {t("fleetAccess.onBoards", {
                                boards: names(variant.boards),
                              })}
                            </span>
                          )}
                        </div>
                      ))}
                      <div className="break-all text-muted-foreground">
                        {row.type}
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={
                        busy || stillReading || holders(row).length === 0
                      }
                      aria-label={t("sshKeys.removeNamed", {
                        name: row.variants[0].comment || row.fingerprint,
                      })}
                      onClick={(event) => {
                        setRemoving({
                          opener: keyboardPlace(event.currentTarget),
                          plan: planRemoval(
                            selected,
                            reads,
                            reading,
                            row.fingerprint
                          ),
                          comments: row.variants.map((v) => v.comment),
                        });
                        setConfirming(true);
                      }}
                    >
                      {t("sshKeys.remove")}
                    </Button>
                  </div>
                  <code className="font-mono text-xs break-all text-muted-foreground select-all">
                    {row.fingerprint}
                  </code>
                  {row.variants.length > 1 && (
                    <p className="text-warning">{t("fleetAccess.differs")}</p>
                  )}
                  {/* With two comments, each line above names its boards. */}
                  {row.variants.length === 1 && (
                    <p>
                      {t("fleetAccess.onBoards", { boards: names(row.on) })}
                    </p>
                  )}
                  {!none && holders(row).length === 0 && (
                    <p className="text-muted-foreground">
                      {t("fleetAccess.notOnSelected")}
                    </p>
                  )}
                  {row.missing.length > 0 && (
                    <p className="text-muted-foreground">
                      {t("fleetAccess.missingOn", {
                        boards: names(row.missing),
                      })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Results
            run={runs.remove}
            title={t("fleetAccess.removeResults", {
              fingerprint: runs.remove?.fingerprint,
            })}
            done={t("fleetAccess.result.removed")}
            nameOf={nameOf}
          />

          <form className="flex max-w-xl flex-col gap-3" onSubmit={add}>
            <KeyTextInput value={key} disabled={busy} />
            <Button
              type="submit"
              className="self-start"
              disabled={busy || none}
            >
              {t("fleetAccess.addKey")}
            </Button>
            {none && <SelectOne />}
          </form>
          <Results
            run={runs.add}
            title={t("fleetAccess.addResults")}
            done={t("fleetAccess.result.added")}
            nameOf={nameOf}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("access.passwordTitle")}</CardTitle>
          <CardDescription>{t("fleetAccess.passwordIntro")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form className="flex max-w-md flex-col gap-2" onSubmit={change}>
            <PasswordFields
              value={passwords}
              onChange={setPasswords}
              disabled={busy}
            />
            <Button
              type="submit"
              className="self-start"
              disabled={busy || none || !rules.canChange}
            >
              {t("access.changePassword")}
            </Button>
            {none && <SelectOne />}
          </form>
          <Results
            run={runs.password}
            title={t("fleetAccess.passwordResults")}
            done={t("fleetAccess.result.changed")}
            nameOf={nameOf}
          />
        </CardContent>
      </Card>

      <ConfirmationModal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          if (!removing) return;
          const { plan, opener } = removing;
          void run(
            "remove",
            removalSteps(plan, (id) => apis.get(id)!),
            plan.fingerprint,
            opener
          );
        }}
        title={t("sshKeys.removeTitle")}
        confirmLabel={t("sshKeys.remove")}
        message={
          removing && (
            <div className="flex flex-col gap-2">
              <p className="break-all">
                {removing.comments
                  .map((comment) => comment || t("sshKeys.noComment"))
                  .join(", ")}
              </p>
              <p className="font-mono text-xs break-all">
                {removing.plan.fingerprint}
              </p>
              <p>
                {t("fleetAccess.removeFrom", {
                  boards: names(removing.plan.remove),
                })}
              </p>
              {removing.plan.lastKey.length > 0 && (
                <p className="font-medium text-foreground">
                  {t("fleetAccess.lastKeyOn", {
                    boards: names(removing.plan.lastKey),
                  })}
                </p>
              )}
              {removing.plan.lastReadableKey.length > 0 && (
                <p className="font-medium text-foreground">
                  {t("fleetAccess.lastReadableKeyOn", {
                    boards: names(removing.plan.lastReadableKey),
                  })}
                </p>
              )}
            </div>
          )
        }
      />
    </div>
  );
}

/** The element, when the keyboard is in use on it; a click is left alone. */
function keyboardPlace(element: Element | null) {
  return element?.matches(":focus-visible") ? element : null;
}

/**
 * A run disables the controls, and the browser then drops the keyboard's place
 * to the top of the page. Put it back: where it was, or, when that is gone or
 * disabled, in the same form, or on the first board.
 */
function giveFocusBack(origin: Element | null) {
  if (document.activeElement !== document.body) return;
  if (!origin || origin === document.body) return;
  const usable = (e: Element | null | undefined): e is HTMLElement =>
    e instanceof HTMLElement && e.isConnected && !e.matches(":disabled");
  const target = [
    origin,
    origin.closest("form")?.querySelector("input, textarea"),
    document.querySelector('[role="checkbox"]'),
  ].find(usable);
  target?.focus({ preventScroll: true });
}

/** Why the buttons beside this are disabled. */
function SelectOne() {
  const { t } = useTranslation();
  return <p className="text-sm text-warning">{t("fleetAccess.selectOne")}</p>;
}

/** One line for every board of a run, whatever happened to it. */
function Results({
  run,
  title,
  done,
  nameOf,
}: {
  run: Run | undefined;
  title: string;
  /** What "done" means for this action. */
  done: string;
  nameOf: (id: string) => string;
}) {
  const {
    t,
    i18n: { language },
  } = useTranslation();

  const words = (outcome: Outcome | undefined): string => {
    if (!outcome) return t("fleetAccess.result.waiting");
    switch (outcome.kind) {
      case "done":
        return done;
      case "already":
        return t("fleetAccess.result.already");
      case "absent":
        return t(
          outcome.atRead
            ? "fleetAccess.result.absentAtRead"
            : "fleetAccess.result.absent"
        );
      case "signedOut":
        return t("fleetAccess.result.signedOut");
      case "noAnswer":
        return t("fleetAccess.result.noAnswer");
      case "skipped":
        return t("fleetAccess.result.skipped", {
          reason: t(`fleetAccess.reason.${outcome.reason}`),
        });
      case "refused": {
        const said = t("fleetAccess.result.refused", {
          message: outcome.message ?? t("fleetAccess.reason.oldOrSignedOut"),
        });
        return outcome.retryAt === undefined
          ? said
          : `${said} ${t("fleetAccess.result.retryAt", {
              time: new Date(outcome.retryAt).toLocaleTimeString(language),
            })}`;
      }
    }
  };

  // The region is there before the results, so that they are announced.
  return (
    <div role="status">
      {run && (
        <div className="rounded-md border p-3 text-sm">
          <p className="font-medium break-all">{title}</p>
          <ul className="mt-1 flex flex-col gap-1">
            {run.ids.map((id) => {
              const outcome = run.results[id];
              const bad = outcome !== undefined && !isSettled(outcome);
              return (
                <li key={id} className="break-words">
                  <span className="font-medium">{nameOf(id)}: </span>
                  <span className={bad ? "text-destructive" : undefined}>
                    {words(outcome)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
