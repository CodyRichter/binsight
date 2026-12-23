import { Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { ButtonRow } from "@/components/ButtonRow";
import { Section } from "@/components/Section";
import { AddLocationButton } from "./AddLocationButton";
import { useCreateLocation, useNamesBeingAdded, type Location } from "./useLocations";

interface RoomSuggestionsProps {
  home: Location;
  names: string[];
}

/** A new home's first step: common rooms, each added by one tap. */
export function RoomSuggestions({ home, names }: RoomSuggestionsProps) {
  const create = useCreateLocation();
  const adding = useNamesBeingAdded(home.id);
  return (
    <Section title="Add a room">
      <ButtonRow slim>
        {names
          .filter((name) => !adding.includes(name))
          .map((name) => (
            <Button
              key={name}
              leftSection={<IconPlus aria-hidden />}
              onClick={() => create({ name, type: "room", parent_id: home.id })}
            >
              {name}
            </Button>
          ))}
        <AddLocationButton inside={home} words="Other room" />
      </ButtonRow>
    </Section>
  );
}
