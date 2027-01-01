import { TextInput } from "@mantine/core";
import { useState, type ReactElement } from "react";
import { LocationIcon } from "@/components/LocationIcon";
import type { LocationType } from "@/components/locationIcons";
import { NameRow } from "@/components/NameRow";
import { Question } from "@/components/Question";
import { TypeChoice } from "@/components/TypeChoice";
import { insideTypes, newLocationType } from "./newLocationType";
import { useCreateLocation, type Location } from "./useLocations";

interface AddLocationQuestionProps {
  /** The button that asks. */
  target: ReactElement;
  /** The target holds a menu, and one of its rows asks this. */
  fromMenu?: boolean;
  /** The location it goes in; a new site when left out. */
  inside?: Location;
  /** Names to add by a tap, under the field. */
  suggestions?: string[];
  opened: boolean;
  onClose: () => void;
}

/** Adding a location by its name; its type follows from the name and what it is put in. */
export function AddLocationQuestion(props: AddLocationQuestionProps) {
  const { target, fromMenu, inside, suggestions = [], opened, onClose } = props;
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<LocationType>();
  const create = useCreateLocation();
  const type = picked ?? newLocationType(inside, name);
  const close = () => {
    setName("");
    setPicked(undefined);
    onClose();
  };
  const add = (added: string) => {
    if (!added.trim()) return;
    create({ name: added.trim(), type, parent_id: inside?.id ?? null });
    close();
  };
  const words = inside ? "Add location" : "Add site";
  return (
    <Question
      target={target}
      fromMenu={fromMenu}
      opened={opened}
      title={words}
      onClose={close}
      onSubmit={(event) => {
        event.preventDefault();
        add(name);
      }}
      submit={words}
      rows={
        suggestions.length > 0 &&
        suggestions.map((suggestion) => (
          <NameRow
            key={suggestion}
            name={suggestion}
            icon={<LocationIcon type={type} size={20} />}
            onPick={() => add(suggestion)}
          />
        ))
      }
    >
      <TextInput
        label={inside ? `New location in ${inside.name}` : "New site"}
        placeholder={inside ? "Name" : "Such as Home or Storage unit"}
        data-autofocus
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
      {inside && inside.type !== "site" && (
        <TypeChoice types={insideTypes} chosen={type} onChoose={setPicked} />
      )}
    </Question>
  );
}
