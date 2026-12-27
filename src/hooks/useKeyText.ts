import { useCallback, useState } from "react";

import { type KeyTextProblem, keyTextProblem } from "@/lib/api/sshKeys";

/** What is typed or loaded into a field for one public key. */
export function useKeyText() {
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<
    KeyTextProblem | "unreadableFile" | null
  >(null);

  // A private key leaves the field the moment it arrives, not at the press of
  // the button: it has no business staying on the screen.
  const take = useCallback((value: string) => {
    const secret = keyTextProblem(value) === "private";
    setText(secret ? "" : value);
    setProblem(secret ? "private" : null);
  }, []);

  /** The line to send, or null after saying why nothing is sent. */
  const checked = (): string | null => {
    const found = keyTextProblem(text);
    if (!found) return text.trim();
    if (found === "private") setText("");
    setProblem(found);
    return null;
  };

  const clear = useCallback(() => {
    setText("");
    setProblem(null);
  }, []);

  return { text, problem, setProblem, take, checked, clear };
}
