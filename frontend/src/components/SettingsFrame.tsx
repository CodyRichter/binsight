import type { ReactNode } from "react";
import { AppPage } from "./AppPage";
import { ButtonRow } from "./ButtonRow";
import { useWiderThan } from "./frameWidths";
import { PageHeader } from "./PageHeader";
import { PageLead } from "./PageLead";
import { SettingsChips } from "./SettingsChips";
import classes from "./SettingsFrame.module.css";
import { settingAddress, settingTitles, type SettingName } from "./settingsPages";

interface SettingsFrameProps {
  setting: SettingName;
  /** How many it lists: "4 accounts". Its chip says so already where there is no pane. */
  count?: string;
  /** How it is now, in a few words: "Connected". */
  state?: string;
  /** What can be done here, the main one first. */
  actions?: ReactNode;
  /** What the rows under it depend on, or what it looks like: chips, a calendar, a label. */
  lead?: ReactNode;
  children?: ReactNode;
}

/** One of an admin's pages of Settings: named beside the pane, and under chips where there is none. */
export function SettingsFrame(props: SettingsFrameProps) {
  const { setting, count, state, actions, lead, children } = props;
  const address = settingAddress(setting);
  const words = [count, state].filter((each) => each !== undefined);
  return (
    <AppPage current="settings" currentView={address} destination>
      {useWiderThan("lg") ? (
        <PageLead
          header={<PageHeader title={settingTitles[setting]} counts={words} actions={actions} />}
        >
          {lead}
        </PageLead>
      ) : (
        <PageLead
          header={<PageHeader title="Settings" />}
          filters={<SettingsChips current={address} />}
        >
          {state && <p className={classes.state}>{state}</p>}
          {actions && <ButtonRow>{actions}</ButtonRow>}
          {lead}
        </PageLead>
      )}
      {children}
    </AppPage>
  );
}
