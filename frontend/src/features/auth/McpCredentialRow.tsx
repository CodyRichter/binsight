import { Button } from "@mantine/core";
import { IconPlugConnected } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Mark } from "@/components/Mark";
import { MarkRow } from "@/components/MarkRow";
import { timeAgo } from "@/components/timeAgo";
import { showToast } from "@/lib/toast";
import { personName } from "./accountWords";
import type { Account } from "./useAccounts";
import { useRevokeMcpCredential, type McpCredential } from "./useMcpCredentials";

interface McpCredentialRowProps {
  credential: McpCredential;
  /** Whose Claude uses it. */
  person?: Account;
}

function lastUse({ works, last_used_at: at }: McpCredential): string {
  if (!works) return "Stopped";
  return at ? `Used ${timeAgo(new Date(at))}` : "Never used";
}

/** A credential someone's Claude reaches Binsight with, and revoking it. */
export function McpCredentialRow({ credential, person }: McpCredentialRowProps) {
  const revoke = useRevokeMcpCredential();
  const [revoking, setRevoking] = useState(false);
  const revokeNow = () => {
    setRevoking(false);
    revoke.mutate(credential.id, {
      onError: (error) => showToast({ message: error.message, onRetry: revokeNow }),
    });
  };
  return (
    <>
      <MarkRow
        mark={
          <Mark>
            <IconPlugConnected size={22} />
          </Mark>
        }
        name={credential.name}
        detail={[person && personName(person), lastUse(credential)].filter(Boolean).join(" · ")}
      >
        <ButtonRow slim>
          <Button
            variant="risky"
            aria-label={`Revoke ${credential.name}`}
            onClick={() => setRevoking(true)}
          >
            Revoke
          </Button>
        </ButtonRow>
      </MarkRow>
      <ConfirmDialog
        opened={revoking}
        title={`Revoke ${credential.name}?`}
        detail="Claude stops reaching Binsight with it."
        cancelLabel="Keep it"
        confirmLabel="Revoke"
        onCancel={() => setRevoking(false)}
        onConfirm={revokeNow}
      />
    </>
  );
}
