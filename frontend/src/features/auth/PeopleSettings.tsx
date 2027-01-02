import { Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { countWords } from "@/components/countWords";
import { ListSection } from "@/components/ListSection";
import { PageState } from "@/components/PageState";
import { SettingsFrame } from "@/components/SettingsFrame";
import { Sheet } from "@/components/Sheet";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { AccountRow } from "./AccountRow";
import { AddAccountForm } from "./AddAccountForm";
import { useOtherAccounts } from "./useAccounts";

/** Everyone else with an account, for an admin to add and manage. */
export function PeopleSettings() {
  const accounts = useOtherAccounts();
  const [adding, setAdding] = useState(false);
  const close = () => setAdding(false);
  const others = accounts.data;
  return (
    <SettingsFrame
      setting="people"
      count={others && countWords(others.length, "account")}
      actions={
        <Button
          variant="strong"
          leftSection={<IconPlus aria-hidden />}
          onClick={() => setAdding(true)}
        >
          Add account
        </Button>
      }
    >
      <PageState
        status={others?.length === 0 ? "empty" : pageStatusOf(accounts)}
        empty={{ statement: "Nobody else yet" }}
        onRetry={() => void accounts.refetch()}
      >
        <ListSection>
          {others?.map((account) => (
            <AccountRow key={account.id} account={account} />
          ))}
        </ListSection>
      </PageState>
      <Sheet opened={adding} title="Add account" onClose={close}>
        <AddAccountForm onDone={close} />
      </Sheet>
    </SettingsFrame>
  );
}
