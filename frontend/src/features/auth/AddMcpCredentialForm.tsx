import { TextInput } from "@mantine/core";
import { useState } from "react";
import { SheetForm } from "@/components/SheetForm";
import { ShownOnce } from "@/components/ShownOnce";
import { claudeCodeCommand } from "./claudeCodeCommand";
import { PersonChoice } from "./PersonChoice";
import type { Account } from "./useAccounts";
import { useCreateMcpCredential } from "./useMcpCredentials";

interface AddMcpCredentialFormProps {
  /** Everyone whose Claude may have one. */
  people: Account[];
  ownId: string;
  onDone: () => void;
}

/** Adds an MCP credential for someone, then shows the command that connects their Claude. */
export function AddMcpCredentialForm({ people, ownId, onDone }: AddMcpCredentialFormProps) {
  const create = useCreateMcpCredential();
  const [name, setName] = useState("");
  const [personId, setPersonId] = useState(ownId);
  if (create.data) {
    return (
      <ShownOnce
        label="Command"
        value={claudeCodeCommand(window.location.origin, create.data.secret)}
        note="The secret is not shown again."
        onDone={onDone}
      />
    );
  }
  const send = () => {
    if (!create.isPending) create.mutate({ name, account_id: personId });
  };
  return (
    <SheetForm submit="Add MCP credential" onSubmit={send}>
      <TextInput
        label="Name"
        placeholder="Claude Code"
        data-autofocus
        value={name}
        onChange={(event) => {
          setName(event.currentTarget.value);
          create.reset();
        }}
        error={create.error?.message}
      />
      {people.length > 1 && (
        <PersonChoice label="For" people={people} chosenId={personId} onChoose={setPersonId} />
      )}
    </SheetForm>
  );
}
