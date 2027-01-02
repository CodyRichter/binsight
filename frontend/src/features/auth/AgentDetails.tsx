import { Button, Stack } from "@mantine/core";
import { AbilityList } from "@/components/AbilityList";
import { Fact } from "@/components/Fact";
import { Facts } from "@/components/Facts";
import { timeAgo } from "@/components/timeAgo";
import { agentAbilities } from "./agentAbilities";
import { wordsOf, type Role } from "./roles";
import type { McpCredential } from "./useMcpCredentials";

interface AgentDetailsProps {
  agent: McpCredential;
  role: Role;
  /** Whose it is, where the list holds more than one person's. */
  owner?: string;
  onRevoke: () => void;
}

function capitalized(words: string): string {
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Whose an AI agent is, what it can do, when it was used, and revoking it. */
export function AgentDetails({ agent, role, owner, onRevoke }: AgentDetailsProps) {
  const { works, created_at: added, last_used_at: used } = agent;
  return (
    <Stack gap="lg">
      <Facts rows>
        {owner && <Fact name="Belongs to">{owner}</Fact>}
        <Fact name="Role">{wordsOf(role).word}</Fact>
        {!works && <Fact name="Account">Disabled</Fact>}
        <Fact name="Last used">{used ? capitalized(timeAgo(new Date(used))) : "Never"}</Fact>
        <Fact name="Added">
          {new Date(added).toLocaleDateString(undefined, { dateStyle: "medium" })}
        </Fact>
      </Facts>
      <AbilityList abilities={agentAbilities(role)} />
      <Button variant="risky" onClick={onRevoke}>
        Revoke
      </Button>
    </Stack>
  );
}
