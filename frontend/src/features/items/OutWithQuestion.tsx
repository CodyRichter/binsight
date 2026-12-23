import { TextInput } from "@mantine/core";
import { useState, type FormEvent, type ReactNode } from "react";
import { Question } from "@/components/Question";

interface OutWithQuestionProps {
  /** The button that asks; without one it opens in a sheet. */
  target?: ReactNode;
  opened: boolean;
  onTake: (outWith: string) => void;
  onClose: () => void;
}

/** Saying who has what is out, by name. */
export function OutWithQuestion({ target, opened, onTake, onClose }: OutWithQuestionProps) {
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
    <Question
      target={target}
      opened={opened}
      title="Out with"
      onClose={close}
      onSubmit={submit}
      submit="Take"
    >
      <TextInput
        label="Who has it?"
        data-autofocus
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
    </Question>
  );
}
