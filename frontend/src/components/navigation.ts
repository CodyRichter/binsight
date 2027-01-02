import type { Icon } from "@tabler/icons-react";

export type Destination = "home" | "views" | "settings";

export const searchPage = "/search";

export interface NavItem {
  name: string;
  to: string;
  icon: Icon;
  /** How many items its page has waiting for details. */
  needsDetails?: number;
  current?: boolean;
}

/** An entry's whole name, saying what its count is of: "Views: 3 need details". */
export function entryLabel({ name, needsDetails = 0 }: NavItem): string {
  if (needsDetails === 0) return name;
  return `${name}: ${needsDetails} ${needsDetails === 1 ? "needs" : "need"} details`;
}
