import { Button } from "@mantine/core";
import { useState } from "react";
import { ListSection } from "@/components/ListSection";
import { SettingRow } from "@/components/SettingRow";
import { useAccess } from "@/lib/api/useAccess";
import { showToast } from "@/lib/toast";
import { ChangePasswordSheet } from "./ChangePasswordSheet";
import { roleWord } from "./roles";
import { useSignOut } from "./useAuthActions";

/** Who this device is signed in as, with changing its password and signing out. */
export function AccountSection() {
  const { account } = useAccess();
  const signOut = useSignOut();
  const [changing, setChanging] = useState(false);
  const signOutNow = () => {
    if (signOut.isPending) return;
    signOut.mutate(undefined, {
      onError: (error) => showToast({ message: error.message, onRetry: signOutNow }),
    });
  };
  if (!account) return null;
  return (
    <ListSection title="Your account">
      <SettingRow name={account.username} detail={roleWord(account.role)}>
        <Button onClick={signOutNow}>Sign out</Button>
      </SettingRow>
      <SettingRow name="Password">
        <Button onClick={() => setChanging(true)}>Change</Button>
      </SettingRow>
      <ChangePasswordSheet opened={changing} onClose={() => setChanging(false)} />
    </ListSection>
  );
}
