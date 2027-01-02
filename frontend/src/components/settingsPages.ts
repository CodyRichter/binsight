import {
  IconDatabase,
  IconHistory,
  IconPrinter,
  IconRobot,
  IconUsers,
  type Icon,
} from "@tabler/icons-react";

export type SettingName = "people" | "agents" | "backups" | "label-printer" | "data";

/** What stands beside each page's name: how many it lists, or how it is now in a word or two. */
export type SettingStates = Partial<Record<SettingName, number | string>>;

/** One's own account, where Settings opens. */
export const ownAccountAddress = "/settings";
export const ownAccountTitle = "Account";

export const settingAddress = (setting: SettingName) => `${ownAccountAddress}/${setting}`;

export const settingTitles: Record<SettingName, string> = {
  people: "People",
  agents: "AI Agents",
  backups: "Backups",
  "label-printer": "Label printer",
  data: "Data",
};

/** The pages of Settings only an admin has, in order. */
export const settingsPages: { setting: SettingName; icon: Icon }[] = [
  { setting: "people", icon: IconUsers },
  { setting: "agents", icon: IconRobot },
  { setting: "backups", icon: IconHistory },
  { setting: "label-printer", icon: IconPrinter },
  { setting: "data", icon: IconDatabase },
];
