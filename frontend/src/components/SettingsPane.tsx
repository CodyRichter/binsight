import { useContext } from "react";
import { useAccess } from "@/lib/api/useAccess";
import { FrameAdditionsContext } from "./frameAdditions";
import { ListSection } from "./ListSection";
import { PaneHeader } from "./PaneHeader";
import { PersonMark } from "./PersonMark";
import { personName } from "./personName";
import { ownAccountAddress, settingAddress, settingsPages, settingTitles } from "./settingsPages";
import { ViewRow } from "./ViewRow";

/** An admin's own account, then what they manage for everyone, beside the one showing. */
export function SettingsPane({ current }: { current?: string }) {
  const { account } = useAccess();
  const states = useContext(FrameAdditionsContext).useSettingStates();
  return (
    <>
      <PaneHeader title="Settings" />
      <ListSection bare>
        {account && (
          <ViewRow
            name={personName(account)}
            mark={<PersonMark size="icon" person={account} />}
            to={ownAccountAddress}
            current={current === ownAccountAddress}
          />
        )}
      </ListSection>
      <PaneHeader title="Binsight" />
      <ListSection bare>
        {settingsPages.map(({ setting, icon: PageIcon }) => (
          <ViewRow
            key={setting}
            name={settingTitles[setting]}
            mark={<PageIcon size={20} />}
            state={states[setting]}
            to={settingAddress(setting)}
            current={current === settingAddress(setting)}
          />
        ))}
      </ListSection>
    </>
  );
}
