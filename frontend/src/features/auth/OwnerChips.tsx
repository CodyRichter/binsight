import { Chip, Group } from "@mantine/core";
import { PersonChip } from "@/components/PersonChip";
import type { Account } from "./useAccounts";

const everyone = "everyone";

interface OwnerChipsProps {
  /** Each person with an agent, and how many they have. */
  owners: { person: Account; count: number }[];
  /** Whose are listed; everyone's when left out. */
  chosenId?: string;
  onChoose: (id: string | undefined) => void;
}

/** Whose AI agents are listed: everyone's, or one person's. */
export function OwnerChips({ owners, chosenId = everyone, onChoose }: OwnerChipsProps) {
  const choose = (id: string | string[]) => onChoose(id === everyone ? undefined : String(id));
  return (
    <Chip.Group value={chosenId} onChange={choose}>
      <Group gap="sm" role="radiogroup" aria-label="Whose agents">
        <Chip value={everyone}>Everyone</Chip>
        {owners.map(({ person, count }) => (
          <PersonChip key={person.id} value={person.id} person={person} count={count} />
        ))}
      </Group>
    </Chip.Group>
  );
}
