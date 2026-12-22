import { Button } from "@mantine/core";
import { IconPlugConnected } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Fold } from "@/components/Fold";
import { showToast } from "@/lib/toast";
import { useRevokeMcpCredential, type McpCredential } from "./useMcpCredentials";

/** A credential Claude reaches Binsight with, and revoking it. */
export function McpCredentialFold({ credential }: { credential: McpCredential }) {
  const revoke = useRevokeMcpCredential();
  const [revoking, setRevoking] = useState(false);
  const revokeNow = () => {
    setRevoking(false);
    revoke.mutate(credential.id, {
      onError: (error) => showToast({ message: error.message, onRetry: revokeNow }),
    });
  };
  return (
    <Fold mark={<IconPlugConnected size={22} />} name={credential.name} detail="MCP credential">
      <ButtonRow slim>
        <Button variant="risky" onClick={() => setRevoking(true)}>
          Revoke
        </Button>
      </ButtonRow>
      <ConfirmDialog
        opened={revoking}
        title={`Revoke ${credential.name}?`}
        detail="Claude stops reaching Binsight with it."
        cancelLabel="Keep it"
        confirmLabel="Revoke"
        onCancel={() => setRevoking(false)}
        onConfirm={revokeNow}
      />
    </Fold>
  );
}
