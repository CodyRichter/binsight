import { useState } from "react";
import { ListSection } from "@/components/ListSection";
import { PageState } from "@/components/PageState";
import { personName } from "@/components/personName";
import { SettingsFrame } from "@/components/SettingsFrame";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { AddAgentButton } from "./AddAgentButton";
import { AgentRow } from "./AgentRow";
import { OwnerChips } from "./OwnerChips";
import { useAccounts } from "./useAccounts";
import { useMcpCredentials } from "./useMcpCredentials";

/** Everyone's AI agents, the last used first, for an admin to look through and revoke. */
export function AgentSettings() {
  const agents = useMcpCredentials();
  const people = useAccounts().data ?? [];
  const [pickedId, setPickedId] = useState<string>();
  const every = agents.data ?? [];
  const owners = people.flatMap((person) => {
    const count = every.filter((agent) => agent.account_id === person.id).length;
    return count > 0 ? [{ person, count }] : [];
  });
  // Someone whose last agent was just revoked has no chip left to go back from.
  const owner = owners.find(({ person }) => person.id === pickedId)?.person;
  const shown = owner ? every.filter((agent) => agent.account_id === owner.id) : every;
  return (
    <SettingsFrame
      setting="agents"
      count={agents.data && `${every.length} connected`}
      actions={<AddAgentButton variant="strong">Add your agent</AddAgentButton>}
      lead={
        owners.length > 1 && (
          <OwnerChips owners={owners} chosenId={owner?.id} onChoose={setPickedId} />
        )
      }
    >
      <PageState
        status={agents.data?.length === 0 ? "empty" : pageStatusOf(agents)}
        empty={{ statement: "No agents yet" }}
        onRetry={() => void agents.refetch()}
      >
        <ListSection>
          {shown.map((agent) => {
            const whose = people.find(({ id }) => id === agent.account_id);
            return (
              <AgentRow
                key={agent.id}
                agent={agent}
                owner={owner || !whose ? undefined : personName(whose)}
              />
            );
          })}
        </ListSection>
      </PageState>
    </SettingsFrame>
  );
}
