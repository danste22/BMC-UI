/**
 * The demo of the fleet: a few boards that exist only in this page.
 *
 * Written, not captured. The keys start from the board demo's own fixture and
 * differ between the boards, so that the page for all boards has something to
 * show. Changes are kept in memory and are gone at the next load. No password
 * is kept. One board has a current password of its own, `demo-board-b`, and
 * refuses any other, so that a refusal can be seen; the others take any.
 */
import type { InternalAxiosRequestConfig } from "axios";

import type { FleetConfig } from "@/fleet/config";
import type { SshKey } from "@/lib/api/sshKeys";

export const DEMO_FLEET: FleetConfig = {
  boards: [
    { id: "board-a", note: "demo board" },
    { id: "board-b", note: "demo board, its password is demo-board-b" },
    { id: "board-c", note: "demo board, as shipped" },
  ],
};

interface DemoBoard {
  keys: SshKey[];
  factory: boolean;
}

const boards = new Map<string, DemoBoard>();

function demoBoard(id: string, fixtureKeys: SshKey[]): DemoBoard {
  let found = boards.get(id);
  if (!found) {
    let keys = structuredClone(fixtureKeys);
    if (id === "board-b") {
      keys = keys.slice(0, 1);
      if (keys[0]) keys[0].comment = "you@example.com";
    }
    found = { keys, factory: id === "board-c" };
    boards.set(id, found);
  }
  return found;
}

/**
 * The answer of a demo board to a request about access, or null for any
 * other request, which the board demo answers.
 */
export function demoFleetAccess(
  config: InternalAxiosRequestConfig,
  fixtures: { access: unknown; keys: SshKey[] }
): { status: number; data: unknown } | null {
  const id = /\/boards\/([^/]+)\/api/.exec(config.baseURL ?? "")?.[1];
  const url = config.url ?? "";
  if (!id || !url.startsWith("/bmc/access")) return null;
  const board = demoBoard(id, fixtures.keys);
  const method = (config.method ?? "get").toLowerCase();
  const body = (
    typeof config.data === "string" ? JSON.parse(config.data) : {}
  ) as { key?: string; fingerprint?: string; current_password?: string };

  if (url === "/bmc/access" && method === "get") {
    return {
      status: 200,
      data: {
        ...(fixtures.access as object),
        factory_password: board.factory,
      },
    };
  }
  if (url === "/bmc/access/password" && method === "post") {
    if (id === "board-b" && body.current_password !== "demo-board-b") {
      return { status: 403, data: "The current password is wrong." };
    }
    board.factory = false;
    return { status: 204, data: "" };
  }
  if (url !== "/bmc/access/ssh-keys") return null;
  if (board.factory) {
    return { status: 403, data: "Change the factory password first." };
  }
  if (method === "post") {
    const [type = "", blob = "", ...comment] = (body.key ?? "").split(/\s+/);
    const key: SshKey = {
      fingerprint: `SHA256:demo-${blob.slice(-24)}`,
      type,
      comment: comment.join(" "),
      bits: null,
      options: false,
      cert_authority: false,
    };
    const added = !board.keys.some((k) => k.fingerprint === key.fingerprint);
    if (added) board.keys.push(key);
    return { status: 200, data: { added, key, keys: board.keys.length } };
  }
  if (method === "delete") {
    const before = board.keys.length;
    board.keys = board.keys.filter((k) => k.fingerprint !== body.fingerprint);
    return before === board.keys.length
      ? { status: 404, data: "No key with that fingerprint." }
      : {
          status: 200,
          data: {
            keys: board.keys.length,
            removed: before - board.keys.length,
          },
        };
  }
  return { status: 200, data: { keys: board.keys, unreadable_lines: [] } };
}
