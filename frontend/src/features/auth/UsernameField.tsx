import { TextInput } from "@mantine/core";

interface UsernameFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

/** The username box that every form naming an account opens with. */
export function UsernameField({ value, onChange, error }: UsernameFieldProps) {
  return (
    <TextInput
      label="Username"
      autoComplete="username"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      autoFocus
      data-autofocus
      value={value}
      onChange={(event) => onChange(event.currentTarget.value)}
      error={error}
    />
  );
}
