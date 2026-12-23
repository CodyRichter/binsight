import { Button } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Fold } from "@/components/Fold";
import { showToast } from "@/lib/toast";
import { RoleChoice } from "./RoleChoice";
import { roleWord, type Role } from "./roles";
import { SetPasswordForm } from "./SetPasswordForm";
import { useDeleteAccount, useUpdateAccount, type Account } from "./useAccounts";

/** Someone else's account: its role, a new password for it, and deleting it. */
export function AccountFold({ account }: { account: Account }) {
  const update = useUpdateAccount();
  const remove = useDeleteAccount();
  const [settingPassword, setSettingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const role = update.variables?.changes.role ?? account.role;
  const shownRole = update.isPending ? role : account.role;
  const changeRole = (chosen: Role) =>
    update.mutate(
      { id: account.id, changes: { role: chosen } },
      {
        onError: (error) =>
          showToast({ message: error.message, onRetry: () => changeRole(chosen) }),
      },
    );
  const deleteNow = () => {
    setDeleting(false);
    remove.mutate(account.id, {
      onError: (error) => showToast({ message: error.message, onRetry: deleteNow }),
    });
  };
  return (
    <Fold mark={account.username.charAt(0)} name={account.username} detail={roleWord(shownRole)}>
      <ButtonRow slim>
        <RoleChoice value={shownRole} onChange={changeRole} />
        <Button
          aria-expanded={settingPassword}
          onClick={() => setSettingPassword(!settingPassword)}
        >
          Set password
        </Button>
        <Button variant="risky" onClick={() => setDeleting(true)}>
          Delete account
        </Button>
      </ButtonRow>
      {settingPassword && (
        <SetPasswordForm account={account} onClose={() => setSettingPassword(false)} />
      )}
      <ConfirmDialog
        opened={deleting}
        title={`Delete ${account.username}?`}
        detail="They are signed out everywhere. Their changes stay in history under their name."
        cancelLabel="Keep it"
        confirmLabel="Delete"
        onCancel={() => setDeleting(false)}
        onConfirm={deleteNow}
      />
    </Fold>
  );
}
