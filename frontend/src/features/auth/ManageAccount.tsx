import { Button, Stack } from "@mantine/core";
import { ButtonRow } from "@/components/ButtonRow";
import { showToast } from "@/lib/toast";
import { PasswordLinkShown } from "./PasswordLinkShown";
import { RoleChoice } from "./RoleChoice";
import {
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

/** What an admin can do to someone's account: its role, its password, and whether it works. */
export function ManageAccount({ account, onDelete, onDone }: ManageAccountProps) {
  const update = useUpdateAccount();
  const createLink = useCreatePasswordLink();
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
  const chosenRole = update.isPending ? update.variables.changes.role : undefined;
  return (
    <Stack gap="lg">
      <RoleChoice value={chosenRole ?? account.role} onChange={(role) => change({ role })} />
      <ButtonRow slim>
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
