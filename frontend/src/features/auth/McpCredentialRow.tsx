import { Button } from "@mantine/core";
import { IconPlugConnected } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Mark } from "@/components/Mark";
import { MarkRow } from "@/components/MarkRow";
import { timeAgo } from "@/components/timeAgo";
import { showToast } from "@/lib/toast";
import { useRevokeMcpCredential, type McpCredential } from "./useMcpCredentials";

/** A credential Claude reaches Binsight with, and revoking it. */
export function McpCredentialRow({ credential }: { credential: McpCredential }) {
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
        detail={`Added ${timeAgo(new Date(credential.created_at))}`}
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
