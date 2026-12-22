import { useState } from "react";
import { InPlaceForm } from "@/components/InPlaceForm";
import { PasswordField } from "@/components/PasswordField";
import { RoleChoice } from "./RoleChoice";
import type { Role } from "./roles";
import { useCreateAccount } from "./useAccounts";
import { UsernameField } from "./UsernameField";

export function AddAccountForm({ onClose }: { onClose: () => void }) {
  const create = useCreateAccount();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("viewer");
  const send = () => {
    if (!create.isPending) create.mutate({ username, password, role }, { onSuccess: onClose });
  };
  return (
    <InPlaceForm label="Add account" submit="Add account" onSubmit={send} onCancel={onClose}>
      <UsernameField
        value={username}
        onChange={(typed) => {
          setUsername(typed);
          create.reset();
        }}
      />
      <PasswordField
        label="Password"
        value={password}
        onChange={(typed) => {
          setPassword(typed);
          create.reset();
        }}
        error={create.error?.message}
      />
      <RoleChoice value={role} onChange={setRole} />
    </InPlaceForm>
  );
}
