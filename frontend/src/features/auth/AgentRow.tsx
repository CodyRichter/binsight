import { Button } from "@mantine/core";
import { IconRobot } from "@tabler/icons-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Mark } from "@/components/Mark";
import { MarkRow } from "@/components/MarkRow";
import { timeAgo } from "@/components/timeAgo";
import { showToast } from "@/lib/toast";
import { useRevokeMcpCredential, type McpCredential } from "./useMcpCredentials";

interface AgentRowProps {
  agent: McpCredential;
  /** Whose it is, where the list holds more than one person's. */
  owner?: string;
}

function lastUse({ works, last_used_at: at }: McpCredential): string {
  if (!works) return "Stopped";
  return at ? `Used ${timeAgo(new Date(at))}` : "Never used";
}

/** An AI agent that can reach Binsight, and revoking it. */
export function AgentRow({ agent, owner }: AgentRowProps) {
  const revoke = useRevokeMcpCredential();
  const [revoking, setRevoking] = useState(false);
  const revokeNow = () => {
    setRevoking(false);
    revoke.mutate(agent.id, {
      onError: (error) => showToast({ message: error.message, onRetry: revokeNow }),
    });
  };
  return (
    <>
      <MarkRow
        mark={
          <Mark>
            <IconRobot size={20} />
          </Mark>
        }
        name={agent.name}
        detail={owner ?? lastUse(agent)}
        reason={owner && lastUse(agent)}
      >
        <Button
          variant="risky"
          aria-label={`Revoke ${agent.name}`}
          onClick={() => setRevoking(true)}
        >
          Revoke
        </Button>
      </MarkRow>
      <ConfirmDialog
        opened={revoking}
        title={`Revoke ${agent.name}?`}
        detail="It can't reach Binsight any more."
        cancelLabel="Keep it"
        confirmLabel="Revoke"
        onCancel={() => setRevoking(false)}
        onConfirm={revokeNow}
      />
    </>
  );
}
