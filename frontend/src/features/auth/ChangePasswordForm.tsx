import { TextInput } from "@mantine/core";
import { useState } from "react";
import { InPlaceForm } from "@/components/InPlaceForm";
import { PasswordField } from "@/components/PasswordField";
import { useChangeOwnPassword } from "./useAccounts";

export function ChangePasswordForm({ onClose }: { onClose: () => void }) {
  const change = useChangeOwnPassword();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const send = () => {
    if (change.isPending) return;
    change.mutate({ current_password: current, new_password: password }, { onSuccess: onClose });
  };
  return (
    <InPlaceForm
      label="Change password"
      submit="Change password"
      onSubmit={send}
      onCancel={onClose}
    >
      <TextInput
        label="Current password"
        type="password"
        autoComplete="current-password"
        autoFocus
        value={current}
        onChange={(event) => {
          setCurrent(event.currentTarget.value);
          change.reset();
        }}
        error={change.error?.message}
      />
      <PasswordField label="New password" value={password} onChange={setPassword} />
    </InPlaceForm>
  );
}
