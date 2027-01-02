import { TextInput } from "@mantine/core";
import { useState } from "react";
import { SheetForm } from "@/components/SheetForm";
import { AgentConnection } from "./AgentConnection";
import { useCreateMcpCredential } from "./useMcpCredentials";

/** Names one of one's own AI agents, then shows what connects it. */
export function AddAgentForm({ onDone }: { onDone: () => void }) {
  const create = useCreateMcpCredential();
  const [name, setName] = useState("");
  if (create.data) return <AgentConnection secret={create.data.secret} onDone={onDone} />;
  const send = () => {
    if (!create.isPending) create.mutate({ name });
  };
  return (
    <SheetForm submit="Add agent" onSubmit={send}>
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
