import { useTranslation } from "react-i18next";

import TextField from "@/components/TextField";
import { passwordRules } from "@/lib/api/passwordChange";

export interface Passwords {
  current: string;
  next: string;
  again: string;
}

export const NO_PASSWORDS: Passwords = { current: "", next: "", again: "" };

/** The three fields of a password change, and what is wrong with them. */
export default function PasswordFields({
  value,
  onChange,
  disabled,
}: {
  value: Passwords;
  onChange: (next: Passwords) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const { longEnough, matches } = passwordRules(
    value.current,
    value.next,
    value.again
  );

  return (
    <>
      <TextField
        name="current-password"
        label={t("access.currentPassword")}
        type="password"
        autoComplete="current-password"
        disabled={disabled}
        value={value.current}
        onChange={(e) => onChange({ ...value, current: e.target.value })}
      />
      <TextField
        name="new-password"
        label={t("access.newPassword")}
        type="password"
        autoComplete="new-password"
        disabled={disabled}
        value={value.next}
        onChange={(e) => onChange({ ...value, next: e.target.value })}
      />
      <TextField
        name="repeat-password"
        label={t("access.repeatPassword")}
        type="password"
        autoComplete="new-password"
        disabled={disabled}
        value={value.again}
        onChange={(e) => onChange({ ...value, again: e.target.value })}
      />
      {/* One message at a time, and only once there is something to say
          about: a rule shown before the first keystroke reads as an error the
          operator has already made. */}
      {value.next !== "" && !longEnough && (
        <div className="text-sm text-muted-foreground">
          {t("access.tooShort")}
        </div>
      )}
      {value.again !== "" && !matches && (
        <div className="text-sm text-muted-foreground">
          {t("access.noMatch")}
        </div>
      )}
    </>
  );
}
