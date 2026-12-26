import { Button, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { MarkList } from "@/components/MarkList";
import { PageState } from "@/components/PageState";
import { Section } from "@/components/Section";
import { Sheet } from "@/components/Sheet";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { AddMcpCredentialForm } from "./AddMcpCredentialForm";
import { McpCredentialRow } from "./McpCredentialRow";
import { useAccounts } from "./useAccounts";
import { useMcpCredentials } from "./useMcpCredentials";

/** The credentials Claude reaches Binsight with, for an admin to add and revoke. */
export function ClaudeSection() {
  const { account: own } = useAccess();
  const accounts = useAccounts();
  const credentials = useMcpCredentials();
  const [adding, setAdding] = useState(false);
  const close = () => setAdding(false);
  // Claude changes things, so its account has to be one that can.
  const people = (accounts.data ?? []).filter(
    ({ role, state }) => role !== "viewer" && state !== "disabled",
  );
  return (
    <Section title="Claude">
      <PageState part status={pageStatusOf(credentials)} onRetry={() => void credentials.refetch()}>
        <Stack gap="sm">
          {credentials.data && credentials.data.length > 0 && (
            <MarkList>
              {credentials.data.map((credential) => (
                <McpCredentialRow
                  key={credential.id}
                  credential={credential}
                  person={accounts.data?.find(({ id }) => id === credential.account_id)}
                />
              ))}
            </MarkList>
          )}
          <ButtonRow quiet slim>
            <Button
              variant="quiet"
              leftSection={<IconPlus aria-hidden />}
              onClick={() => setAdding(true)}
            >
              Add MCP credential
            </Button>
          </ButtonRow>
        </Stack>
      </PageState>
      <Sheet opened={adding} title="Add MCP credential" onClose={close}>
        {own && <AddMcpCredentialForm people={people} ownId={own.id} onDone={close} />}
      </Sheet>
    </Section>
  );
}
