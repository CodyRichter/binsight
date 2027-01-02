import { Button } from "@mantine/core";
import { useState } from "react";
import { PersonLead } from "@/components/PersonLead";
import { PersonMark } from "@/components/PersonMark";
import { personName } from "@/components/personName";
import { Sheet } from "@/components/Sheet";
import type { useAccess } from "@/lib/api/useAccess";
import { showToast } from "@/lib/toast";
import { hiddenUsername } from "./accountWords";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { ProfileForm } from "./ProfileForm";
import { wordsOf } from "./roles";
import { useSignOut } from "./useAuthActions";
import { ownProfile } from "./useProfile";

interface AccountLeadProps {
  account: NonNullable<ReturnType<typeof useAccess>["account"]>;
  /** The name is the page's title. */
  titled: boolean;
}

/** The signed-in person, with changing their profile and password, and signing out. */
export function AccountLead({ account, titled }: AccountLeadProps) {
  const signOut = useSignOut();
  const [open, setOpen] = useState<"profile" | "password">();
  const signOutNow = () => {
    if (signOut.isPending) return;
    signOut.mutate(undefined, {
      onError: (error) => showToast({ message: error.message, onRetry: signOutNow }),
    });
  };
  const close = () => setOpen(undefined);
  return (
    <>
      <PersonLead
        titled={titled}
        mark={<PersonMark size="large" person={account} />}
        name={personName(account)}
        detail={[hiddenUsername(account), wordsOf(account.role).word].filter(Boolean).join(" · ")}
      >
        <Button onClick={() => setOpen("profile")}>Edit profile</Button>
        <Button onClick={() => setOpen("password")}>Change password</Button>
        <Button onClick={signOutNow}>Sign out</Button>
      </PersonLead>
      <Sheet opened={open === "profile"} title="Edit profile" onClose={close}>
        <ProfileForm person={account} address={ownProfile} onDone={close} />
      </Sheet>
      <Sheet opened={open === "password"} title="Change password" onClose={close}>
        <ChangePasswordForm onDone={close} />
      </Sheet>
    </>
  );
}
