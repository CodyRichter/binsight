import { TextInput } from "@mantine/core";
import { useState, type FormEvent, type ReactElement } from "react";
import { Question } from "@/components/Question";

interface WebLinkQuestionProps {
  /** The button that asks. */
  target: ReactElement;
  opened: boolean;
  onAttach: (link: { url: string; name: string | null }) => void;
  onClose: () => void;
}

/** Attaching a web link by its address, with a name if one is given. */
export function WebLinkQuestion({ target, opened, onAttach, onClose }: WebLinkQuestionProps) {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const close = () => {
    setUrl("");
    setName("");
    onClose();
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!url.trim()) return;
    onAttach({ url: url.trim(), name: name.trim() || null });
    close();
  };
  return (
    <Question
      target={target}
      opened={opened}
      title="Web link"
      onClose={close}
      onSubmit={submit}
      submit="Attach"
    >
      <TextInput
        label="Address"
        type="url"
        data-autofocus
        value={url}
        onChange={(event) => setUrl(event.currentTarget.value)}
      />
      <TextInput
        label="Name"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
    </Question>
  );
}
