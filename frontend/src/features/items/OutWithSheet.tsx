import { Button, TextInput } from "@mantine/core";
import { useState, type FormEvent } from "react";
import { Sheet } from "@/components/Sheet";

interface OutWithSheetProps {
  opened: boolean;
  onTake: (outWith: string) => void;
  onClose: () => void;
}

/** Saying who has what is out, by name. */
export function OutWithSheet({ opened, onTake, onClose }: OutWithSheetProps) {
  const [name, setName] = useState("");
  const typed = name.trim();
  const close = () => {
    setName("");
    onClose();
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!typed) return;
    close();
    onTake(typed);
  };
  return (
    <Sheet opened={opened} title="Out with" onClose={close} onSubmit={submit}>
      <TextInput
        label="Name"
        data-autofocus
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
      <Button type="submit" variant="primary">
        Take
      </Button>
    </Sheet>
  );
}
