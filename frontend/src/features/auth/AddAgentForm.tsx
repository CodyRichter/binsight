import { Stack, Text, TextInput } from "@mantine/core";
import { useState } from "react";
import { SheetForm } from "@/components/SheetForm";
import { useAccess } from "@/lib/api/useAccess";
import { AgentKindChoice } from "./AgentKindChoice";
import { otherAgent, type AgentKind } from "./agentSetup";
import { wordsOf } from "./roles";
import { useCreateMcpCredential, type McpCredentialCreated } from "./useMcpCredentials";

interface AddAgentFormProps {
  onAdded: (agent: McpCredentialCreated, kind: AgentKind) => void;
}

/** Picks and names one of one's own AI agents, and says what it will be able to do. */
export function AddAgentForm({ onAdded }: AddAgentFormProps) {
  const create = useCreateMcpCredential();
  const { account } = useAccess();
  const [kind, setKind] = useState<AgentKind>("Claude Code");
  const [typed, setTyped] = useState<string>();
  const name = typed ?? (kind === otherAgent ? "" : kind);
  const role = account && wordsOf(account.role);
  const send = () => {
    if (create.isPending) return;
    create.mutate({ name }, { onSuccess: (agent) => onAdded(agent, kind) });
  };
  return (
    <SheetForm submit="Add agent" onSubmit={send}>
      <AgentKindChoice
        chosen={kind}
        onChoose={(picked) => {
          setKind(picked);
          create.reset();
        }}
      />
      <TextInput
        label="Name"
        value={name}
        onChange={(event) => {
          setTyped(event.currentTarget.value);
          create.reset();
        }}
        error={create.error?.message}
      />
      {role && (
        <Stack gap="xs">
          <Text>Role: {role.word}</Text>
          <Text size="sm" c="dimmed">
            {role.agentAllows ?? role.allows}
          </Text>
        </Stack>
      )}
    </SheetForm>
  );
}
