import { TextInput } from "@mantine/core";
import { useState, type FormEvent, type ReactNode } from "react";
import { Question } from "@/components/Question";
import { newLocationType } from "./newLocationType";
import { useCreateLocation, type Location } from "./useLocations";

interface AddLocationQuestionProps {
  /** The button that asks. */
  target: ReactNode;
  /** The location it goes in; a new site when left out. */
  inside?: Location;
  opened: boolean;
  onClose: () => void;
}

/** Adding a location by its name; its type follows from what it is put in. */
export function AddLocationQuestion(props: AddLocationQuestionProps) {
  const { target, inside, opened, onClose } = props;
  const [name, setName] = useState("");
  const create = useCreateLocation();
  function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    create({ name: name.trim(), type: newLocationType(inside), parent_id: inside?.id ?? null });
    setName("");
    onClose();
  }
  return (
    <Question
      target={target}
      opened={opened}
      title={inside ? "Add location" : "Add site"}
      onClose={onClose}
      onSubmit={add}
      submit={inside ? "Add location" : "Add site"}
    >
      <TextInput
        label={inside ? `New location in ${inside.name}` : "New site"}
        placeholder={inside ? "Name" : "Such as Home or Storage unit"}
        data-autofocus
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
    </Question>
  );
}
