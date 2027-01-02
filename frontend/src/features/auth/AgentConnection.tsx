import { Button, Stack, Text } from "@mantine/core";
import { CopyValue } from "@/components/CopyValue";
import { claudeCodeCommand, mcpAddress } from "./claudeCodeCommand";

interface AgentConnectionProps {
  secret: string;
  onDone: () => void;
}

/** What a new AI agent connects with: for any agent, and as Claude Code's own command. */
export function AgentConnection({ secret, onDone }: AgentConnectionProps) {
  const { origin } = window.location;
  return (
    <Stack gap="lg">
      <Stack component="dl" gap="lg" m={0}>
        <CopyValue name="Address" value={mcpAddress(origin)} />
        <CopyValue name="Secret" value={secret} />
        <CopyValue name="Claude Code command" value={claudeCodeCommand(origin, secret)} />
      </Stack>
      <Text size="sm" c="dimmed">
        The secret is not shown again.
      </Text>
      <Button variant="strong" autoFocus onClick={onDone}>
        Done
      </Button>
    </Stack>
  );
}
