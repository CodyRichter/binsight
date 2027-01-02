import type { ReactNode } from "react";
import { AppPage } from "@/components/AppPage";
import { useWiderThan } from "@/components/frameWidths";
import { PageHeader } from "@/components/PageHeader";
import { PageLead } from "@/components/PageLead";
import { SettingsChips } from "@/components/SettingsChips";
import { ownAccountAddress } from "@/components/settingsPages";
import { useAccess } from "@/lib/api/useAccess";
import { AccountLead } from "./AccountLead";
import { DeviceList } from "./DeviceList";

interface OwnAccountProps {
  /** What someone who is not an admin has under it, since an admin has a page for each. */
  children: ReactNode;
}

/** Who this device is signed in as and where else they are: the page Settings opens on. */
export function OwnAccount({ children }: OwnAccountProps) {
  const { account, isAdmin } = useAccess();
  const wide = useWiderThan("lg");
  const lead = account && <AccountLead account={account} titled={wide} />;
  return (
    <AppPage current="settings" currentView={ownAccountAddress} destination>
      {wide ? (
        lead
      ) : (
        <PageLead
          header={<PageHeader title="Settings" />}
          filters={isAdmin && <SettingsChips current={ownAccountAddress} />}
        >
          {lead}
        </PageLead>
      )}
      <DeviceList />
      {!isAdmin && children}
    </AppPage>
  );
}
