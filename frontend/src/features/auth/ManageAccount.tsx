import { Button, Stack } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { showToast } from "@/lib/toast";
import { PasswordLinkShown } from "./PasswordLinkShown";
import { ProfileForm } from "./ProfileForm";
import { RoleChoice } from "./RoleChoice";
import {
  accounts,
  useCreatePasswordLink,
  useUpdateAccount,
  type Account,
  type AccountChanges,
} from "./useAccounts";

interface ManageAccountProps {
  account: Account;
  onDelete: () => void;
  onDone: () => void;
}

/** What an admin can do to someone's account: who it is, what it may do, and whether it works. */
export function ManageAccount({ account, onDelete, onDone }: ManageAccountProps) {
  const update = useUpdateAccount();
  const createLink = useCreatePasswordLink();
  const [editing, setEditing] = useState(false);
  const hasPassword = account.state === "active";
  const disabled = account.state === "disabled";
  const change = (changes: AccountChanges) =>
    update.mutate(
      { id: account.id, changes },
      {
        onError: (error) => showToast({ message: error.message, onRetry: () => change(changes) }),
      },
    );
  const makeLink = () => {
    if (createLink.isPending) return;
    createLink.mutate(account.id, {
      onError: (error) => showToast({ message: error.message, onRetry: makeLink }),
    });
  };
  if (createLink.data) {
    const label = hasPassword ? "Password link" : "Invite link";
    return <PasswordLinkShown label={label} link={createLink.data} onDone={onDone} />;
  }
  if (editing) {
    const address = `${accounts}/${account.id}`;
    return <ProfileForm person={account} address={address} onDone={() => setEditing(false)} />;
  }
  const chosenRole = update.isPending ? update.variables.changes.role : undefined;
  return (
    <Stack gap="lg">
      <RoleChoice value={chosenRole ?? account.role} onChange={(role) => change({ role })} />
      <ButtonRow slim>
        <Button onClick={() => setEditing(true)}>Edit profile</Button>
        {!disabled && (
          <Button onClick={makeLink}>{hasPassword ? "Reset password" : "New invite link"}</Button>
        )}
        <Button onClick={() => change({ disabled: !disabled })}>
          {disabled ? "Enable" : "Disable"}
        </Button>
        <Button variant="risky" onClick={onDelete}>
          Delete account
        </Button>
      </ButtonRow>
    </Stack>
  );
}
