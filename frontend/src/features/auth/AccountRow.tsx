import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { MarkRow } from "@/components/MarkRow";
import { Sheet } from "@/components/Sheet";
import { showToast } from "@/lib/toast";
import { accountDetail } from "./accountDetail";
import { ManageAccount } from "./ManageAccount";
import { useDeleteAccount, type Account } from "./useAccounts";

/** Someone else's account, which opens to manage it. */
export function AccountRow({ account }: { account: Account }) {
  const remove = useDeleteAccount();
  const [open, setOpen] = useState<"managing" | "deleting">();
  const close = () => setOpen(undefined);
  const deleteNow = () => {
    close();
    remove.mutate(account.id, {
      onError: (error) => showToast({ message: error.message, onRetry: deleteNow }),
    });
  };
  return (
    <>
      <MarkRow
        mark={account.username.charAt(0)}
        name={account.username}
        detail={accountDetail(account)}
        onOpen={() => setOpen("managing")}
      />
      <Sheet opened={open === "managing"} title={account.username} onClose={close}>
        <ManageAccount account={account} onDelete={() => setOpen("deleting")} onDone={close} />
      </Sheet>
      <ConfirmDialog
        opened={open === "deleting"}
        title={`Delete ${account.username}?`}
        detail="They are signed out everywhere. Their changes stay in history under their name."
        cancelLabel="Keep it"
        confirmLabel="Delete"
        onCancel={close}
        onConfirm={deleteNow}
      />
    </>
  );
}
