import { useState } from "react";
import { ListSection } from "@/components/ListSection";
import { PageState } from "@/components/PageState";
import { personName } from "@/components/personName";
import { SettingsFrame } from "@/components/SettingsFrame";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { AddAgentButton } from "./AddAgentButton";
import { AgentRow } from "./AgentRow";
import { OwnerChips } from "./OwnerChips";
import { wordsOf } from "./roles";
import { useAccounts } from "./useAccounts";
import { useMcpCredentials } from "./useMcpCredentials";

const countWords = (count: number) => (count === 1 ? "1 agent" : `${count} agents`);

/** Everyone's AI agents, the last used first, for an admin to look through and revoke. */
export function AgentSettings() {
  const agents = useMcpCredentials();
  const accounts = useAccounts();
  const people = accounts.data ?? [];
  const [pickedId, setPickedId] = useState<string>();
  const every = agents.data ?? [];
  const owners = people.flatMap((person) => {
    const count = every.filter((agent) => agent.account_id === person.id).length;
    return count > 0 ? [{ person, count }] : [];
  });
  // Someone whose last agent was just revoked has no chip left to go back from.
  const owner = owners.find(({ person }) => person.id === pickedId)?.person;
  const shown = every.flatMap((agent) => {
    const person = people.find(({ id }) => id === agent.account_id);
    return person && (!owner || owner === person) ? [{ agent, person }] : [];
  });
  return (
    <SettingsFrame
      setting="agents"
      count={agents.data && countWords(every.length)}
      actions={<AddAgentButton variant="strong">Add your agent</AddAgentButton>}
      lead={
        owners.length > 1 && (
          <OwnerChips owners={owners} chosenId={owner?.id} onChoose={setPickedId} />
        )
      }
    >
      <PageState
        status={agents.data?.length === 0 ? "empty" : pageStatusOf(agents.data ? accounts : agents)}
        empty={{ statement: "No agents yet" }}
        onRetry={() => {
          void agents.refetch();
          void accounts.refetch();
        }}
      >
        <ListSection>
          {shown.map(({ agent, person }) => {
            const { word } = wordsOf(person.role);
            return (
              <AgentRow
                key={agent.id}
                agent={agent}
                role={person.role}
                owner={personName(person)}
                detail={owner ? word : `${personName(person)} · ${word}`}
              />
            );
          })}
        </ListSection>
      </PageState>
    </SettingsFrame>
  );
}
