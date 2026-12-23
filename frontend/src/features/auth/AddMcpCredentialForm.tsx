import { TextInput } from "@mantine/core";
import { useState } from "react";
import { InPlaceForm } from "@/components/InPlaceForm";
import { ApiError } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import { McpCredentialCommand } from "./McpCredentialCommand";
import { useCreateMcpCredential } from "./useMcpCredentials";

function refusalOf(error: Error | null): string | undefined {
  if (error instanceof ApiError && !error.isNetworkError) return error.message;
  return undefined;
}

export function AddMcpCredentialForm({ onClose }: { onClose: () => void }) {
  const create = useCreateMcpCredential();
  const [name, setName] = useState("");
  // The secret lives only here, so closing the form by any route forgets it.
  const [secret, setSecret] = useState<string>();
  const send = () => {
    if (create.isPending) return;
    create.mutate(name, {
      onSuccess: (created) => setSecret(created.secret),
      onError: (error) => {
        if (error instanceof ApiError && error.isNetworkError)
          showToast({ message: error.message, onRetry: send });
      },
    });
  };
  if (secret) return <McpCredentialCommand secret={secret} onDone={onClose} />;
  return (
    <InPlaceForm
      label="Add MCP credential"
      submit="Add MCP credential"
      onSubmit={send}
      onCancel={onClose}
    >
      <TextInput
        label="Name"
        placeholder="Claude Code"
        autoFocus
        value={name}
        onChange={(event) => {
          setName(event.currentTarget.value);
          create.reset();
        }}
        error={refusalOf(create.error)}
      />
    </InPlaceForm>
  );
}
