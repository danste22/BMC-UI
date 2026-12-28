import { FileUp } from "lucide-react";
import { type ChangeEvent, type ReactNode, useRef } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { type useKeyText } from "@/hooks/useKeyText";

/** A file past this is far past the daemon's limit, and is refused there. */
const MAX_FILE_BYTES = 32 * 1024;

const PROBLEMS = {
  empty: "sshKeys.emptyInput",
  multiline: "sshKeys.multiline",
  private: "sshKeys.privateKey",
  unreadableFile: "sshKeys.fileFailed",
} as const;

/** The field for one public key, pasted or read from a .pub file. */
export default function KeyTextInput({
  value,
  onTake,
  refusal,
  disabled,
}: {
  value: ReturnType<typeof useKeyText>;
  /** Called with what was typed or read, after the field has taken it. */
  onTake?: () => void;
  /** What a board said against the key, shown under the field. */
  refusal?: ReactNode;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const file = useRef<HTMLInputElement>(null);
  const { text, problem, setProblem, take } = value;

  const put = (next: string) => {
    take(next);
    onTake?.();
  };

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const chosen = input.files?.[0];
    if (!chosen) return;
    try {
      put((await chosen.slice(0, MAX_FILE_BYTES).text()).trim());
    } catch {
      setProblem("unreadableFile");
    }
    // So that choosing the same file again is a change.
    input.value = "";
  };

  return (
    <>
      <Field>
        <FieldLabel htmlFor="ssh-public-key">{t("sshKeys.field")}</FieldLabel>
        <Textarea
          id="ssh-public-key"
          name="ssh-public-key"
          className="min-h-24 font-mono text-xs break-all"
          placeholder="ssh-ed25519 AAAA… user@host"
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          disabled={disabled}
          value={text}
          aria-invalid={problem !== null || Boolean(refusal)}
          aria-describedby={problem || refusal ? "ssh-key-problem" : undefined}
          onChange={(e) => put(e.target.value)}
        />
      </Field>
      {problem && (
        <p
          id="ssh-key-problem"
          role="alert"
          className="text-sm text-destructive"
        >
          {t(PROBLEMS[problem])}
        </p>
      )}
      {!problem && refusal ? (
        <div
          id="ssh-key-problem"
          role="alert"
          className="flex flex-col gap-1 text-sm text-destructive"
        >
          {refusal}
        </div>
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={disabled}
        onClick={() => file.current?.click()}
      >
        <FileUp data-icon="inline-start" />
        {t("sshKeys.chooseFile")}
      </Button>
      <input
        ref={file}
        type="file"
        accept=".pub"
        className="hidden"
        onChange={(e) => void chooseFile(e)}
      />
    </>
  );
}
