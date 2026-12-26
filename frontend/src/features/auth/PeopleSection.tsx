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
import { AccountRow } from "./AccountRow";
import { AddAccountForm } from "./AddAccountForm";
import { useAccounts } from "./useAccounts";

/** Everyone else with an account, for an admin to add and manage. */
export function PeopleSection() {
  const { account: own } = useAccess();
  const accounts = useAccounts();
  const [adding, setAdding] = useState(false);
  const others = accounts.data?.filter((account) => account.id !== own?.id) ?? [];
  const close = () => setAdding(false);
  return (
    <Section title="People">
      <PageState part status={pageStatusOf(accounts)} onRetry={() => void accounts.refetch()}>
        <Stack gap="sm">
          {others.length > 0 && (
            <MarkList>
              {others.map((account) => (
                <AccountRow key={account.id} account={account} />
              ))}
            </MarkList>
          )}
          <ButtonRow quiet slim>
            <Button
              variant="quiet"
              leftSection={<IconPlus aria-hidden />}
              onClick={() => setAdding(true)}
            >
              Add account
            </Button>
          </ButtonRow>
        </Stack>
      </PageState>
      <Sheet opened={adding} title="Add account" onClose={close}>
        <AddAccountForm onDone={close} />
      </Sheet>
    </Section>
  );
}
