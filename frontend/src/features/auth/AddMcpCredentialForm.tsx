import { TextInput } from "@mantine/core";
import { useState } from "react";
import { SheetForm } from "@/components/SheetForm";
import { ShownOnce } from "@/components/ShownOnce";
import { claudeCodeCommand } from "./claudeCodeCommand";
import { useCreateMcpCredential } from "./useMcpCredentials";

/** Adds an MCP credential by name, then shows the command that connects Claude with it. */
export function AddMcpCredentialForm({ onDone }: { onDone: () => void }) {
  const create = useCreateMcpCredential();
  const [name, setName] = useState("");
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
    if (!create.isPending) create.mutate(name);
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
    </SheetForm>
  );
}
