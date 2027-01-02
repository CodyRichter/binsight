import { ButtonRow } from "@/components/ButtonRow";
import { ListSection } from "@/components/ListSection";
import { PageState } from "@/components/PageState";
import { settingTitles } from "@/components/settingsPages";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useAccess } from "@/lib/api/useAccess";
import { AddAgentButton } from "./AddAgentButton";
import { AgentRow } from "./AgentRow";
import { useMcpCredentials } from "./useMcpCredentials";

/** One's own AI agents, under one's own account, for everyone but an admin. */
export function OwnAgents() {
  const agents = useMcpCredentials();
  const { account } = useAccess();
  return (
    <PageState part status={pageStatusOf(agents)} onRetry={() => void agents.refetch()}>
      <ListSection
        title={settingTitles.agents}
        count={agents.data?.length}
        adding={
          <ButtonRow quiet>
            <AddAgentButton variant="quiet">Add agent</AddAgentButton>
          </ButtonRow>
        }
      >
        {account &&
          agents.data?.map((agent) => (
            <AgentRow key={agent.id} agent={agent} role={account.role} />
          ))}
      </ListSection>
    </PageState>
  );
}
