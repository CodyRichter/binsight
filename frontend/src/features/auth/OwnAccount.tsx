import { Button } from "@mantine/core";
import type { ReactNode } from "react";
import { AppPage } from "@/components/AppPage";
import { useWiderThan } from "@/components/frameWidths";
import { PageFoot } from "@/components/PageFoot";
import { PageHeader } from "@/components/PageHeader";
import { PageLead } from "@/components/PageLead";
import { SettingsChips } from "@/components/SettingsChips";
import { ownAccountAddress, ownAccountTitle } from "@/components/settingsPages";
import { useAccess } from "@/lib/api/useAccess";
import { AccountLead } from "./AccountLead";
import { DeviceList } from "./DeviceList";
import { useSignOut } from "./useAuthActions";

interface OwnAccountProps {
  /** What someone who is not an admin has under it, since an admin has a page for each. */
  children: ReactNode;
}

/** Who this device is signed in as and where else they are: the page Settings opens on. */
export function OwnAccount({ children }: OwnAccountProps) {
  const { account, isAdmin } = useAccess();
  const besidePane = useWiderThan("lg");
  const wide = useWiderThan("md");
  const signOut = useSignOut();
  return (
    <AppPage current="settings" currentView={ownAccountAddress} destination>
      <PageLead
        header={<PageHeader title={besidePane ? ownAccountTitle : "Settings"} />}
        filters={!besidePane && isAdmin && <SettingsChips current={ownAccountAddress} />}
      />
      {account && <AccountLead account={account} />}
      <DeviceList onSignOutHere={wide ? signOut : undefined} />
      {!isAdmin && children}
      {!wide && (
        <PageFoot>
          <Button fullWidth onClick={signOut}>
            Sign out
          </Button>
        </PageFoot>
      )}
    </AppPage>
  );
}
