import { useState } from "react";
import { SheetForm } from "@/components/SheetForm";
import { PasswordLinkShown } from "./PasswordLinkShown";
import { RoleChoice } from "./RoleChoice";
import type { Role } from "./roles";
import { useCreateAccount } from "./useAccounts";
import { UsernameField } from "./UsernameField";

/** Adds someone by username and role, then shows the link they choose their password with. */
export function AddAccountForm({ onDone }: { onDone: () => void }) {
  const create = useCreateAccount();
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<Role>("viewer");
  if (create.data) {
    const { username: invited, password_link: link } = create.data;
    return <PasswordLinkShown label={`Invite link for ${invited}`} link={link} onDone={onDone} />;
  }
  const send = () => {
    if (!create.isPending) create.mutate({ username, role });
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
      <RoleChoice value={role} onChange={setRole} />
    </SheetForm>
  );
}
