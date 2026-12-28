/**
 * What a BMC restart does to the compute modules, by board revision, kept free
 * of React so `npm test` can run it.
 *
 * On every board the restart restarts the on-board switch too, so the nodes
 * lose their network for about half a minute. The boards differ in power. The
 * Turing Pi 2 v2.5 has latches on the node power rails, and its nodes keep it.
 * The v2.4 has none: with firmware v2.65.0 or newer the BMC starts the new
 * kernel without a reset (kexec) and the nodes normally keep their power, but
 * that is not certain. When it is not possible, the restart goes through
 * U-Boot and switches all four nodes off. An older firmware does that more
 * often.
 *
 * An unknown revision (the answer has not arrived, the daemon would not give
 * it, the EEPROM holds none, a revision this file has not heard of) is neither:
 * the copy then holds for both.
 *
 * No imports: this file runs under node with nothing else loaded.
 */

/** What happens to the nodes' power when the BMC restarts. */
export type RebootNodes = "keep_running" | "may_power_cycle" | "unknown";

/**
 * `board_revision` as `GET /bmc?opt=get&type=about` sends it -- `v2.5.2` --
 * read as the revision of the board. Only 2.4 and 2.5 are known; anything else
 * is `unknown`, never a guess.
 */
export function nodesOnReboot(revision: unknown): RebootNodes {
  if (typeof revision !== "string") return "unknown";
  // The field is read from a fixed-width EEPROM and may arrive NUL-padded.
  const clean = revision.split("\u0000").join("").trim();
  const match = /^v?(\d+)\.(\d+)(?:\.|$)/i.exec(clean);
  if (!match) return "unknown";
  const [major, minor] = [Number(match[1]), Number(match[2])];
  if (major === 2 && minor === 4) return "may_power_cycle";
  if (major === 2 && minor === 5) return "keep_running";
  return "unknown";
}

/**
 * How long an answer is kept. A known revision does not change. `unknown` is
 * not kept: the daemon also sends an empty revision when it could not read the
 * EEPROM that one time, and refuses the question in some states, so the next
 * page that needs it asks again.
 */
export function rebootAnswerStaleTime(answer: RebootNodes | undefined): number {
  return answer === undefined || answer === "unknown" ? 0 : Infinity;
}
