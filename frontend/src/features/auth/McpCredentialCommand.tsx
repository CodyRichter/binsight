import { Button, Stack, Text, Textarea } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { claudeCodeCommand } from "./claudeCodeCommand";

interface McpCredentialCommandProps {
  secret: string;
  onDone: () => void;
}

/** The command that connects Claude, shown once, since the secret in it is not kept. */
export function McpCredentialCommand({ secret, onDone }: McpCredentialCommandProps) {
  const [copied, setCopied] = useState(false);
  const command = claudeCodeCommand(window.location.origin, secret);
  // The clipboard exists only on HTTPS or localhost; elsewhere the command is selected by hand.
  const clipboard = "clipboard" in navigator ? navigator.clipboard : null;
  return (
    <Stack gap="md" maw={560}>
      <Textarea label="Command" readOnly autosize value={command} />
      <Text size="sm" c="dimmed">
        The secret is not shown again.
      </Text>
      <ButtonRow slim>
        {clipboard && (
          <Button
            variant="strong"
            autoFocus
            onClick={() => void clipboard.writeText(command).then(() => setCopied(true))}
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        )}
        <Button onClick={onDone}>Done</Button>
      </ButtonRow>
    </Stack>
  );
}
