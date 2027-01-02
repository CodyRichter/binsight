import { Button, Group, Stack, Text } from "@mantine/core";
import { IconCheck, IconCircle } from "@tabler/icons-react";
import { CopyValue } from "@/components/CopyValue";
import { Fold } from "@/components/Fold";
import { agentSetup, mcpAddress, otherAgent, secretHeader, type AgentKind } from "./agentSetup";
import { useIsConnected, type McpCredentialCreated } from "./useMcpCredentials";

interface AgentConnectionProps {
  agent: McpCredentialCreated;
  kind: AgentKind;
  onDone: () => void;
}

/** What a new AI agent connects with, and whether it has reached Binsight yet. */
export function AgentConnection({ agent, kind, onDone }: AgentConnectionProps) {
  const { origin } = window.location;
  const connected = useIsConnected(agent.id);
  const setup = kind === otherAgent ? undefined : agentSetup(kind, origin, agent.secret);
  const credentials = (
    <Stack component="dl" gap="lg" m={0}>
      <CopyValue name="Address" value={mcpAddress(origin)} />
      <CopyValue name="Secret" value={agent.secret} />
      <CopyValue name="Header" value={secretHeader(agent.secret)} />
    </Stack>
  );
  const Glyph = connected ? IconCheck : IconCircle;
  return (
    <Stack gap="lg">
      {setup ? (
        <>
          <Stack component="dl" gap="lg" m={0}>
            <CopyValue code name={setup.place} value={setup.text} />
          </Stack>
          <Fold name="Address and secret">{credentials}</Fold>
        </>
      ) : (
        credentials
      )}
      <Text size="sm" c="dimmed">
        The secret is not shown again.
      </Text>
      <Group justify="space-between">
        <Group gap="sm" role="status">
          <Glyph aria-hidden size={20} />
          <Text c={connected ? undefined : "dimmed"}>
            {connected ? "Connected" : "Not connected yet"}
          </Text>
        </Group>
        <Button variant="strong" autoFocus onClick={onDone}>
          Done
        </Button>
      </Group>
    </Stack>
  );
}
