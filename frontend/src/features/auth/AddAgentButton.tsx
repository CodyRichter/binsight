import { Button, type ButtonProps } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { AddAgentForm } from "./AddAgentForm";
import { AgentConnection } from "./AgentConnection";
import type { AgentKind } from "./agentSetup";
import type { McpCredentialCreated } from "./useMcpCredentials";

/** Opens the sheet that adds one more of one's own AI agents, then connects it. */
export function AddAgentButton(props: Pick<ButtonProps, "variant" | "children">) {
  const [opened, setOpened] = useState(false);
  const [added, setAdded] = useState<{ agent: McpCredentialCreated; kind: AgentKind }>();
  const open = () => {
    setAdded(undefined);
    setOpened(true);
  };
  const close = () => setOpened(false);
  const title = added ? `Connect ${added.agent.name}` : "Add agent";
  return (
    <>
      <Button {...props} leftSection={<IconPlus aria-hidden />} onClick={open} />
      <Sheet opened={opened} title={title} onClose={close}>
        {added ? (
          <AgentConnection {...added} onDone={close} />
        ) : (
          <AddAgentForm onAdded={(agent, kind) => setAdded({ agent, kind })} />
        )}
      </Sheet>
    </>
  );
}
