import { Button } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { Section } from "@/components/Section";
import { SettingState } from "@/components/SettingState";
import { Sheet } from "@/components/Sheet";
import { useAccess } from "@/lib/api/useAccess";
import { showToast } from "@/lib/toast";
import { accountDetail, personName } from "./accountWords";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { DeviceList } from "./DeviceList";
import { PersonMark } from "./PersonMark";
import { ProfileForm } from "./ProfileForm";
import { useSignOut } from "./useAuthActions";
import { ownProfile } from "./useProfile";

/** Who this device is signed in as, with changing its password and signing out. */
export function YouSection() {
  const { account } = useAccess();
  const signOut = useSignOut();
  const [open, setOpen] = useState<"profile" | "password" | "devices">();
  if (!account) return null;
  const signOutNow = () => {
    if (signOut.isPending) return;
    signOut.mutate(undefined, {
      onError: (error) => showToast({ message: error.message, onRetry: signOutNow }),
    });
  };
  const close = () => setOpen(undefined);
  return (
    <Section title="You">
      <SettingState
        person
        picture={<PersonMark size="large" person={account} />}
        state={personName(account)}
        details={[accountDetail(account)]}
      >
        <ButtonRow slim>
          <Button onClick={() => setOpen("profile")}>Edit profile</Button>
          <Button onClick={() => setOpen("password")}>Change password</Button>
          <Button onClick={() => setOpen("devices")}>Devices</Button>
          <Button onClick={signOutNow}>Sign out</Button>
        </ButtonRow>
      </SettingState>
      <Sheet opened={open === "profile"} title="Edit profile" onClose={close}>
        <ProfileForm person={account} address={ownProfile} onDone={close} />
      </Sheet>
      <Sheet opened={open === "password"} title="Change password" onClose={close}>
        <ChangePasswordForm onDone={close} />
      </Sheet>
      <Sheet opened={open === "devices"} title="Devices" onClose={close}>
        <DeviceList />
      </Sheet>
    </Section>
  );
}
