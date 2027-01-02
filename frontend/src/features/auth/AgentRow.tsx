import { IconRobot } from "@tabler/icons-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Mark } from "@/components/Mark";
import { MarkRow } from "@/components/MarkRow";
import { Sheet } from "@/components/Sheet";
import { timeAgo } from "@/components/timeAgo";
import { showToast } from "@/lib/toast";
import { AgentDetails } from "./AgentDetails";
import type { Role } from "./roles";
import { useRevokeMcpCredential, type McpCredential } from "./useMcpCredentials";

interface AgentRowProps {
  agent: McpCredential;
  /** Its owner's, which is what it may do. */
  role: Role;
  owner?: string;
  /** What the list says of it beside when it was used. */
  detail?: string;
}

function lastUse({ works, last_used_at: at }: McpCredential): string {
  if (!works) return "Stopped";
  return at ? `Used ${timeAgo(new Date(at))}` : "Not connected yet";
}

/** An AI agent that can reach Binsight, which opens to say what it can do and to revoke it. */
export function AgentRow({ agent, role, owner, detail }: AgentRowProps) {
  const revoke = useRevokeMcpCredential();
  const [open, setOpen] = useState<"details" | "revoking">();
  const close = () => setOpen(undefined);
  const revokeNow = () => {
    close();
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
        detail={detail ?? lastUse(agent)}
        reason={detail && lastUse(agent)}
        onOpen={() => setOpen("details")}
      />
      <Sheet opened={open === "details"} title={agent.name} onClose={close}>
        <AgentDetails
          agent={agent}
          role={role}
          owner={owner}
          onRevoke={() => setOpen("revoking")}
        />
      </Sheet>
      <ConfirmDialog
        opened={open === "revoking"}
        title={`Revoke ${agent.name}?`}
        detail="It can't reach Binsight any more."
        cancelLabel="Keep it"
        confirmLabel="Revoke"
        onCancel={close}
        onConfirm={revokeNow}
      />
    </>
  );
}
