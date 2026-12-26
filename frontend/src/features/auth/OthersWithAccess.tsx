import { Button, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { FoldList } from "@/components/FoldList";
import { PageState } from "@/components/PageState";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { AccountFold } from "./AccountFold";
import { AddAccountForm } from "./AddAccountForm";
import { AddMcpCredentialForm } from "./AddMcpCredentialForm";
import { McpCredentialFold } from "./McpCredentialFold";
import { useAccounts } from "./useAccounts";
import { useMcpCredentials } from "./useMcpCredentials";

/** The household's other accounts and Claude's credentials, for an admin to add and change. */
export function OthersWithAccess({ ownId }: { ownId: string }) {
  const accounts = useAccounts();
  const credentials = useMcpCredentials();
  const [adding, setAdding] = useState<"account" | "credential">();
  const failed = [accounts, credentials].find((read) => !read.isSuccess) ?? accounts;
  const others = accounts.data?.filter((account) => account.id !== ownId) ?? [];
  const toggle = (kind: "account" | "credential") => setAdding(adding === kind ? undefined : kind);
  const close = () => setAdding(undefined);
  return (
    <PageState part status={pageStatusOf(failed)} onRetry={() => void failed.refetch()}>
      <Stack gap="sm" mt="lg">
        <FoldList>
          {others.map((account) => (
            <AccountFold key={account.id} account={account} />
          ))}
          {credentials.data?.map((credential) => (
            <McpCredentialFold key={credential.id} credential={credential} />
          ))}
        </FoldList>
        <ButtonRow quiet slim>
          <Button
            variant="quiet"
            leftSection={<IconPlus aria-hidden />}
            aria-expanded={adding === "account"}
            onClick={() => toggle("account")}
          >
            Add account
          </Button>
          <Button
            variant="quiet"
            leftSection={<IconPlus aria-hidden />}
            aria-expanded={adding === "credential"}
            onClick={() => toggle("credential")}
          >
            Add MCP credential
          </Button>
        </ButtonRow>
        {adding === "account" && <AddAccountForm onClose={close} />}
        {adding === "credential" && <AddMcpCredentialForm onClose={close} />}
      </Stack>
    </PageState>
  );
}
