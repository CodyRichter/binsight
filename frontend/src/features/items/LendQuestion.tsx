import { TextInput } from "@mantine/core";
import { useState, type FormEvent, type ReactNode } from "react";
import { Question } from "@/components/Question";

interface LendQuestionProps {
  /** The button that asks; without one it opens in a sheet. */
  target?: ReactNode;
  opened: boolean;
  onLend: (name: string) => void;
  onClose: () => void;
}

/** Saying who something is lent to, by name. */
export function LendQuestion({ target, opened, onLend, onClose }: LendQuestionProps) {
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
    onLend(typed);
  };
  return (
    <Question
      target={target}
      opened={opened}
      title="Lend to"
      titled
      onClose={close}
      onSubmit={submit}
      submit="Lend"
    >
      <TextInput
        label="Name"
        data-autofocus
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
    </Question>
  );
}
