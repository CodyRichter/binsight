import { TextInput } from "@mantine/core";
import { useState } from "react";
import { SheetForm } from "@/components/SheetForm";
import { personName } from "@/components/personName";
import { PasswordLinkShown } from "./PasswordLinkShown";
import { RoleChoice } from "./RoleChoice";
import type { Role } from "./roles";
import { useCreateAccount } from "./useAccounts";
import { UsernameField } from "./UsernameField";

/** Adds someone by username, name and role, then shows the link they choose their password with. */
export function AddAccountForm({ onDone }: { onDone: () => void }) {
  const create = useCreateAccount();
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("viewer");
  if (create.data) {
    const label = `Invite link for ${personName(create.data)}`;
    return <PasswordLinkShown label={label} link={create.data.password_link} onDone={onDone} />;
  }
  const send = () => {
    if (!create.isPending) create.mutate({ username, name: name.trim() || null, role });
  };
  return (
    <SheetForm submit="Add account" onSubmit={send}>
      <UsernameField
        value={username}
        onChange={(typed) => {
          setUsername(typed);
          create.reset();
        }}
        error={create.error?.message}
      />
      <TextInput
        label="Display name"
        placeholder="Optional"
        autoComplete="off"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
      <RoleChoice value={role} onChange={setRole} />
    </SheetForm>
  );
}
