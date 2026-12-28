import { useState } from "react";
import { useTranslation } from "react-i18next";

import PasswordFields, { NO_PASSWORDS } from "@/components/PasswordFields";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { passwordRules } from "@/lib/api/passwordChange";
import { useSetPasswordMutation } from "@/lib/api/set";

/**
 * Changing the local account's password.
 *
 * Its own component because it is rendered in two places that are not each
 * other's neighbours: the Access tab, where it is one card among several, and
 * the page a board still on its factory password shows instead of everything
 * else. Two copies of a password form is two places for the length rule to
 * drift from the daemon's.
 *
 * The current password is asked of everybody, including an operator the
 * gateway vouched for. Their certificate proves the gateway trusts them; it
 * does not prove they hold this board's console, and a change made without
 * the old password is a lockout anyone with a live session could perform.
 */
export default function PasswordForm({
  account,
  onChanged,
}: {
  account: string;
  onChanged?: () => void;
}) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const setPassword = useSetPasswordMutation();

  const [passwords, setPasswords] = useState(NO_PASSWORDS);

  const { canChange } = passwordRules(
    passwords.current,
    passwords.next,
    passwords.again
  );

  const apply = () => {
    setPassword.mutate(
      {
        username: account,
        current_password: passwords.current,
        new_password: passwords.next,
      },
      {
        onSuccess: () => {
          setPasswords(NO_PASSWORDS);
          toast({ title: t("access.passwordChanged") });
          onChanged?.();
        },
      }
    );
  };

  return (
    <div className="flex max-w-md flex-col gap-2">
      <PasswordFields value={passwords} onChange={setPasswords} />
      <div>
        <Button
          type="button"
          disabled={!canChange || setPassword.isPending}
          onClick={apply}
        >
          {t("access.changePassword")}
        </Button>
      </div>
      <div className="text-sm text-muted-foreground">
        {t("access.sessionsNote")}
      </div>
    </div>
  );
}
