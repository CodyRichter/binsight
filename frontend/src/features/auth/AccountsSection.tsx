import { IconPlus } from "@tabler/icons-react";
import { Button } from "@mantine/core";
import { useState } from "react";
import { ChosenValue } from "@/components/ChosenValue";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ListSection } from "@/components/ListSection";
import { PageState } from "@/components/PageState";
import { SettingRow } from "@/components/SettingRow";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { showToast } from "@/lib/toast";
import { AccountSheet } from "./AccountSheet";
import { AddAccountSheet } from "./AddAccountSheet";
import { roleWord } from "./roles";
import { useAccounts, useDeleteAccount, type Account } from "./useAccounts";

/** The household's accounts, for an admin to add, change and delete. */
export function AccountsSection() {
  const accounts = useAccounts();
  const signedIn = useAccess().account;
  const remove = useDeleteAccount();
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Account | null>(null);
  const opened = accounts.data?.find((account) => account.id === open) ?? null;

  const deleteNow = (account: Account) => {
    setDeleting(null);
    remove.mutate(account.id, {
      onError: (error) => showToast({ message: error.message, onRetry: () => deleteNow(account) }),
    });
  };

  return (
    <PageState status={pageStatusOf(accounts)} onRetry={() => void accounts.refetch()}>
      <ListSection
        title="Accounts"
        action={
          <Button
            variant="quiet"
            leftSection={<IconPlus aria-hidden size={20} />}
            onClick={() => setAdding(true)}
          >
            Add account
          </Button>
        }
      >
        {accounts.data?.map((account) => (
          <SettingRow
            key={account.id}
            name={account.username}
            detail={account.id === signedIn?.id ? "You" : undefined}
          >
            <ChosenValue
              value={roleWord(account.role)}
              label={`${account.username}'s role`}
              invitation=""
              onChoose={() => setOpen(account.id)}
            />
          </SettingRow>
        ))}
      </ListSection>
      <AddAccountSheet opened={adding} onClose={() => setAdding(false)} />
      <AccountSheet account={opened} onClose={() => setOpen(null)} onDelete={setDeleting} />
      <ConfirmDialog
        opened={deleting !== null}
        title={`Delete ${deleting?.username ?? ""}?`}
        detail="They are signed out everywhere. Their changes stay in history under their name."
        cancelLabel="Keep it"
        confirmLabel="Delete"
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && deleteNow(deleting)}
      />
    </PageState>
  );
}
