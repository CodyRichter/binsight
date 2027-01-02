import { useContext } from "react";
import { useAccess } from "@/lib/api/useAccess";
import { FrameAdditionsContext } from "./frameAdditions";
import { personName } from "./personName";
import { ownAccountAddress, settingAddress, settingsPages, settingTitles } from "./settingsPages";
import { ViewChips } from "./ViewChips";

/** An admin's pages of Settings as chips, where there is no room for the pane. */
export function SettingsChips({ current }: { current: string }) {
  const { account } = useAccess();
  const states = useContext(FrameAdditionsContext).useSettingStates();
  const own = { name: account ? personName(account) : "", to: ownAccountAddress };
  const pages = settingsPages.map(({ setting }) => {
    const state = states[setting];
    return {
      name: settingTitles[setting],
      to: settingAddress(setting),
      count: typeof state === "number" ? state : undefined,
    };
  });
  const chips = [own, ...pages].map((chip) => ({ ...chip, current: chip.to === current }));
  return <ViewChips label="Settings" views={chips} />;
}
