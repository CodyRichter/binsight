import { TextInput } from "@mantine/core";
import type { KeyboardEvent } from "react";

function nextField(field: HTMLInputElement): HTMLInputElement | undefined {
  const fields = field.closest("ul")?.querySelectorAll<HTMLInputElement>("[data-name-field]") ?? [];
  const all = Array.from(fields);
  return all[all.indexOf(field) + 1];
}

function handleKey(event: KeyboardEvent<HTMLInputElement>) {
  if (event.nativeEvent.isComposing) return;
  const field = event.currentTarget;
  if (event.key === "Escape") {
    field.value = "";
    field.blur();
  }
  if (event.key === "Enter") {
    const next = nextField(field);
    // Leaving the field saves it, so Enter only has to go on.
    if (next) next.focus();
    else field.blur();
  }
}

/** Names one unnamed thing among others: leaving it saves, and Enter goes on to the next one's. */
export function NameField({ onName }: { onName: (name: string) => void }) {
  return (
    <TextInput
      data-name-field
      aria-label="Name this item"
      placeholder="Name"
      autoComplete="off"
      enterKeyHint="next"
      onKeyDown={handleKey}
      onBlur={(event) => {
        const typed = event.currentTarget.value.trim();
        if (typed) onName(typed);
      }}
    />
  );
}
