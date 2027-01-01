import { useState, type FormEvent, type ReactElement } from "react";
import { NamePicker } from "@/components/NamePicker";
import { NameRow } from "@/components/NameRow";
import { PickerField } from "@/components/PickerField";
import { Question } from "@/components/Question";
import { useTags } from "./useNames";

interface TagQuestionProps {
  /** The button that asks; without one it opens in a sheet. */
  target?: ReactElement;
  opened: boolean;
  current: string[];
  onAdd: (tag: string) => void;
  onClose: () => void;
}

/** Adding a tag to an item: one already in use, or a new one typed. */
export function TagQuestion({ target, opened, current, onAdd, onClose }: TagQuestionProps) {
  const [query, setQuery] = useState("");
  const tags = useTags(opened).data?.items ?? [];
  const typed = query.trim().toLowerCase();
  const shown = tags.filter((tag) => !current.includes(tag.name) && tag.name.includes(typed));
  const add = (tag: string) => {
    setQuery("");
    onClose();
    if (!current.includes(tag)) onAdd(tag);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (typed) add(typed);
  };
  return (
    <NamePicker query={query} opened={opened}>
      <Question
        target={target}
        opened={opened}
        title="Add tag"
        onClose={() => {
          setQuery("");
          onClose();
        }}
        onSubmit={submit}
        submit="Add"
        rows={shown.map((tag) => (
          <NameRow
            key={tag.name}
            name={tag.name}
            itemCount={tag.item_count}
            onPick={() => add(tag.name)}
          />
        ))}
      >
        <PickerField
          label="Tag"
          placeholder="usb-c"
          data-autofocus
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </Question>
    </NamePicker>
  );
}
