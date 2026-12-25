import type { Icon } from "@tabler/icons-react";

export type Destination = "home" | "views" | "inbox" | "settings";

export const searchPage = "/search";

export interface NavItem {
  name: string;
  to: string;
  icon: Icon;
  count?: number;
  /** Keeps its count in sight while the navigation is collapsed, for what waits to be done. */
  badge?: boolean;
  current?: boolean;
}

export interface NavSection {
  id: string;
  title: string;
  to?: string;
  /** Shown in place of the title while the navigation is collapsed. */
  icon?: Icon;
  current?: boolean;
  items: NavItem[];
}
