import { Button, Stack } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { Mark } from "@/components/Mark";
import { SettingState } from "@/components/SettingState";
import type { AuthStatus } from "@/lib/api/useAuthStatus";
import { showToast } from "@/lib/toast";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { roleWord } from "./roles";
import { useSignOut } from "./useAuthActions";

/** Who this device is signed in as, with changing its password and signing out. */
export function OwnAccount({ account }: { account: NonNullable<AuthStatus["account"]> }) {
  const signOut = useSignOut();
  const [changing, setChanging] = useState(false);
  const signOutNow = () => {
    if (signOut.isPending) return;
    signOut.mutate(undefined, {
      onError: (error) => showToast({ message: error.message, onRetry: signOutNow }),
    });
  };
  return (
    <SettingState
      person
      picture={<Mark large>{account.username.charAt(0)}</Mark>}
      state={account.username}
      details={[roleWord(account.role)]}
    >
      <Stack gap="lg">
        <ButtonRow slim>
          <Button aria-expanded={changing} onClick={() => setChanging(!changing)}>
            Change password
          </Button>
          <Button onClick={signOutNow}>Sign out</Button>
        </ButtonRow>
        {changing && <ChangePasswordForm onClose={() => setChanging(false)} />}
      </Stack>
    </SettingState>
  );
}
