import { Chip, Group } from "@mantine/core";
import { knownAgents, otherAgent, type AgentKind } from "./agentSetup";

interface AgentKindChoiceProps {
  chosen: AgentKind;
  onChoose: (kind: AgentKind) => void;
}

/** Which agent is being added: each as a chip, one of them pressed. */
export function AgentKindChoice({ chosen, onChoose }: AgentKindChoiceProps) {
  return (
    <Chip.Group value={chosen} onChange={(kind) => onChoose(kind as AgentKind)}>
      <Group gap="sm" role="radiogroup" aria-label="Agent">
        {[...knownAgents, otherAgent].map((kind) => (
          <Chip key={kind} value={kind}>
            {kind}
          </Chip>
        ))}
      </Group>
    </Chip.Group>
  );
}
