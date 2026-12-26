import { Button } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { Mark } from "@/components/Mark";
import { Section } from "@/components/Section";
import { SettingState } from "@/components/SettingState";
import { Sheet } from "@/components/Sheet";
import { useAccess } from "@/lib/api/useAccess";
import { showToast } from "@/lib/toast";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { wordsOf } from "./roles";
import { useSignOut } from "./useAuthActions";

/** Who this device is signed in as, with changing its password and signing out. */
export function YouSection() {
  const { account } = useAccess();
  const signOut = useSignOut();
  const [changing, setChanging] = useState(false);
  if (!account) return null;
  const signOutNow = () => {
    if (signOut.isPending) return;
    signOut.mutate(undefined, {
      onError: (error) => showToast({ message: error.message, onRetry: signOutNow }),
    });
  };
  const close = () => setChanging(false);
  return (
    <Section title="You">
      <SettingState
        person
        picture={<Mark large>{account.username.charAt(0)}</Mark>}
        state={account.username}
        details={[wordsOf(account.role).word]}
      >
        <ButtonRow slim>
          <Button onClick={() => setChanging(true)}>Change password</Button>
          <Button onClick={signOutNow}>Sign out</Button>
        </ButtonRow>
      </SettingState>
      <Sheet opened={changing} title="Change password" onClose={close}>
        <ChangePasswordForm onDone={close} />
      </Sheet>
    </Section>
  );
}
