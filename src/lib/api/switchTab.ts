/** The tabs of the Switch page, as they are named in `?tab=`. */
export const switchTabs = [
  "ports",
  "traffic",
  "errors",
  "macs",
  "qos",
] as const;

export type SwitchTab = (typeof switchTabs)[number];

/** The tab a link asks for, or undefined when there is no such tab. */
export function parseSwitchTab(value: unknown): SwitchTab | undefined {
  return switchTabs.find((tab) => tab === value);
}
