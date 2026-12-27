import { createFileRoute } from "@tanstack/react-router";

import { parseSwitchTab, type SwitchTab } from "@/lib/api/switchTab";

/**
 * `?tab=qos` opens the page on that tab, so a refresh or a bookmark comes
 * back to where you were. Here rather than in `switch.lazy.tsx` for the
 * reason given in `console.tsx`.
 *
 * An unknown tab is dropped, and the page opens on its first tab.
 */
export const Route = createFileRoute("/_tabLayout/switch")({
  // Named even when it is undefined: a key left out here would let the
  // unchecked value from the address through.
  validateSearch: (search: Record<string, unknown>): { tab?: SwitchTab } => ({
    tab: parseSwitchTab(search.tab),
  }),
});
