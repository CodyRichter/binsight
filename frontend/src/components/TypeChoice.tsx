import { Chip, Group } from "@mantine/core";
import type { LocationType } from "./locationIcons";

interface TypeChoiceProps {
  types: LocationType[];
  chosen: LocationType;
  onChoose: (type: LocationType) => void;
}

/** What type a location being added is: each type as a chip, one of them pressed. */
export function TypeChoice({ types, chosen, onChoose }: TypeChoiceProps) {
  return (
    <Chip.Group value={chosen} onChange={(type) => onChoose(type as LocationType)}>
      <Group gap="sm" role="radiogroup" aria-label="Type">
        {types.map((type) => (
          <Chip key={type} value={type}>
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </Chip>
        ))}
      </Group>
    </Chip.Group>
  );
}
