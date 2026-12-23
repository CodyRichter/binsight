import { useState } from "react";
import { InPlaceForm } from "@/components/InPlaceForm";
import { PasswordField } from "@/components/PasswordField";
import { useUpdateAccount, type Account } from "./useAccounts";

interface SetPasswordFormProps {
  account: Account;
  onClose: () => void;
}

/** A new password for someone who forgot theirs, which signs them out everywhere. */
export function SetPasswordForm({ account, onClose }: SetPasswordFormProps) {
  const update = useUpdateAccount();
  const [password, setPassword] = useState("");
  const send = () => {
    if (update.isPending) return;
    update.mutate({ id: account.id, changes: { password } }, { onSuccess: onClose });
  };
  return (
    <InPlaceForm label="Set password" submit="Set password" onSubmit={send} onCancel={onClose}>
      <PasswordField
        label="New password"
        autoFocus
        value={password}
        onChange={(typed) => {
          setPassword(typed);
          update.reset();
        }}
        error={update.error?.message}
      />
    </InPlaceForm>
  );
}
