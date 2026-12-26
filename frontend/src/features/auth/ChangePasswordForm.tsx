import { TextInput } from "@mantine/core";
import { useState } from "react";
import { PasswordField } from "@/components/PasswordField";
import { SheetForm } from "@/components/SheetForm";
import { useChangeOwnPassword } from "./useAccounts";

/** A new password for this account, which signs its other devices out. */
export function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const change = useChangeOwnPassword();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const send = () => {
    if (change.isPending) return;
    change.mutate({ current_password: current, new_password: password }, { onSuccess: onDone });
  };
  return (
    <SheetForm submit="Change password" onSubmit={send}>
      <TextInput
        label="Current password"
        type="password"
        autoComplete="current-password"
        data-autofocus
        value={current}
        onChange={(event) => {
          setCurrent(event.currentTarget.value);
          change.reset();
        }}
        error={change.error?.message}
      />
      <PasswordField label="New password" value={password} onChange={setPassword} />
    </SheetForm>
  );
}
