import { Text, TextInput } from "@mantine/core";
import { useState } from "react";
import { InPlaceForm } from "@/components/InPlaceForm";
import { PasswordField } from "@/components/PasswordField";
import { SheetForm } from "@/components/SheetForm";
import { useChangeOwnPassword } from "./useAccounts";

interface ChangePasswordFormProps {
  /** On the page rather than in a sheet, with its own Cancel. */
  inPlace?: boolean;
  onDone: () => void;
}

const words = "Change password";

/** A new password for this account, which signs its other devices out. */
export function ChangePasswordForm({ inPlace, onDone }: ChangePasswordFormProps) {
  const change = useChangeOwnPassword();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const send = () => {
    if (change.isPending) return;
    change.mutate({ current_password: current, new_password: password }, { onSuccess: onDone });
  };
  const fields = (
    <>
      <TextInput
        label="Current password"
        type="password"
        autoComplete="current-password"
        autoFocus={inPlace}
        data-autofocus
        value={current}
        onChange={(event) => {
          setCurrent(event.currentTarget.value);
          change.reset();
        }}
        error={change.error?.message}
      />
      <PasswordField label="New password" value={password} onChange={setPassword} />
      <Text size="sm" c="dimmed">
        Signs out your other devices
      </Text>
    </>
  );
  if (inPlace) {
    return (
      <InPlaceForm label={words} submit={words} onSubmit={send} onCancel={onDone}>
        {fields}
      </InPlaceForm>
    );
  }
  return (
    <SheetForm submit={words} onSubmit={send}>
      {fields}
    </SheetForm>
  );
}
