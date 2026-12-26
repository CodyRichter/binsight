import { Chip, Group, Input } from "@mantine/core";
import { useId } from "react";
import { personName } from "./accountWords";
import type { Account } from "./useAccounts";

interface PersonChoiceProps {
  label: string;
  people: Account[];
  chosenId: string;
  onChoose: (id: string) => void;
}

/** One person out of the household: each as a chip, one of them pressed. */
export function PersonChoice({ label, people, chosenId, onChoose }: PersonChoiceProps) {
  const labelId = useId();
  return (
    <Chip.Group value={chosenId} onChange={(id) => onChoose(id as string)}>
      <div>
        <Input.Label id={labelId} labelElement="div">
          {label}
        </Input.Label>
        <Group gap="sm" role="radiogroup" aria-labelledby={labelId}>
          {people.map((person) => (
            <Chip key={person.id} value={person.id}>
              {personName(person)}
            </Chip>
          ))}
        </Group>
      </div>
    </Chip.Group>
  );
}
