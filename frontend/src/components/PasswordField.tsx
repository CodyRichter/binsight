import { TextInput, UnstyledButton } from "@mantine/core";
import { useState } from "react";
import classes from "./PasswordField.module.css";

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoFocus?: boolean;
}

/** A new password, typed once, that Show makes readable to check it. */
export function PasswordField({ label, value, onChange, error, autoFocus }: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  return (
    <TextInput
      label={label}
      type={shown ? "text" : "password"}
      autoComplete="new-password"
      autoCapitalize="none"
      spellCheck={false}
      autoFocus={autoFocus}
      value={value}
      onChange={(event) => onChange(event.currentTarget.value)}
      error={error}
      rightSectionWidth={64}
      rightSection={
        <UnstyledButton
          className={classes.toggle}
          aria-label={shown ? "Hide password" : "Show password"}
          onClick={() => setShown(!shown)}
        >
          {shown ? "Hide" : "Show"}
        </UnstyledButton>
      }
    />
  );
}
