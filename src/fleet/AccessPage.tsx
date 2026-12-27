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
  lastKeyBoards,
  notDone,
  type Outcome,
  passwordStep,
  readBoard,
  removeStep,
  type Run,
  runOnBoards,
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
  const [selected, setSelected] = useState(() => boards.map((b) => b.id));
  const runs = useSyncExternalStore(store.subscribe, store.runs);
  const [passwords, setPasswords] = useState(NO_PASSWORDS);
  const key = useKeyText();
  const [removing, setRemoving] = useState<JoinedKey | null>(null);
  const [confirming, setConfirming] = useState(false);
  const busy = useSyncExternalStore(gate.subscribe, gate.busy);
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
      void readBoard(api).then((result) => {
        if (latest.current.get(id) === ticket) {
          setReads((all) => ({ ...all, [id]: result }));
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
    setSelected(ids);
    if (ids.length === 0) setPasswords(NO_PASSWORDS);
  };

  const run = async (
    action: Action,
    stepFor: (id: string) => Step,
    fingerprint?: string
  ) => {
    // Boards in the order of the page, whatever order they were ticked in.
    const ids = boards.map((b) => b.id).filter((id) => selected.includes(id));
    if (ids.length === 0 || !gate.begin()) return;
    store.start(action, ids, fingerprint);
    try {
      const results = await runOnBoards(
        ids.map((id) => [id, stepFor(id)]),
        (id, outcome) => {
          store.report(action, id, outcome);
          // What the board holds now; after no answer, what it may hold.
          if (outcome.kind !== "skipped") read(id);
        }
      );
      const left = notDone(ids, results);
      if (left.length > 0) setSelected(left);
      else if (action === "add") key.clear();
      else if (action === "password") setPasswords(NO_PASSWORDS);
    } finally {
      gate.end();
    }
  };

  const add = (event: FormEvent) => {
    event.preventDefault();
    const line = key.checked();
    if (line === null) return;
    void run("add", (id) => addStep(readOf(id), apis.get(id)!, line));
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
    void run("password", (id) => passwordStep(readOf(id), apis.get(id)!, both));
  };

  const keys = joinKeys(boards.map((b) => [b.id, readOf(b.id)]));
  const unread = boards
    .map((b) => b.id)
    .filter((id) => readOf(id).state !== "ready");
  const holders = (row: JoinedKey) =>
    selected.filter((id) => row.on.includes(id));
  const none = selected.length === 0;

  const targets = removing ? holders(removing) : [];
  const last = removing
    ? lastKeyBoards(targets, reads, removing.fingerprint)
    : [];
  const unreadableLast = last.filter((id) => {
    const state = readOf(id);
    return state.state === "ready" && state.unreadable.length > 0;
  });
  const plainLast = last.filter((id) => !unreadableLast.includes(id));

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>{t("fleetAccess.boards")}</CardTitle>
          <CardDescription>{t("fleetAccess.boardsHint")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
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
                      disabled={busy || holders(row).length === 0}
                      aria-label={t("sshKeys.removeNamed", {
                        name: row.variants[0].comment || row.fingerprint,
                      })}
                      onClick={() => {
                        setRemoving(row);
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
          const { fingerprint } = removing;
          void run(
            "remove",
            (id) => removeStep(readOf(id), apis.get(id)!, fingerprint),
            fingerprint
          );
        }}
        title={t("sshKeys.removeTitle")}
        confirmLabel={t("sshKeys.remove")}
        message={
          removing && (
            <div className="flex flex-col gap-2">
              <p className="break-all">
                {removing.variants
                  .map((v) => v.comment || t("sshKeys.noComment"))
                  .join(", ")}
              </p>
              <p className="font-mono text-xs break-all">
                {removing.fingerprint}
              </p>
              <p>{t("fleetAccess.removeFrom", { boards: names(targets) })}</p>
              {plainLast.length > 0 && (
                <p className="font-medium text-foreground">
                  {t("fleetAccess.lastKeyOn", { boards: names(plainLast) })}
                </p>
              )}
              {unreadableLast.length > 0 && (
                <p className="font-medium text-foreground">
                  {t("fleetAccess.lastReadableKeyOn", {
                    boards: names(unreadableLast),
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
        return t("fleetAccess.result.absent");
      case "noAnswer":
        return t("fleetAccess.result.noAnswer");
      case "skipped":
        return t("fleetAccess.result.skipped", {
          reason: t(`fleetAccess.reason.${outcome.reason}`),
        });
      case "refused": {
        const said = t("fleetAccess.result.refused", {
          message: outcome.message ?? t("fleetAccess.reason.tooOld"),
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
