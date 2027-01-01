import { useRef, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from "react";
import { namesIn } from "./namesIn";

interface NameFieldOptions {
  onEnter: (name: string) => void;
  onNameChange?: (name: string) => void;
  /** Given a pasted list instead of it going into the field, which holds one name. */
  onPasteSeveral?: (pasted: string) => void;
}

/** A field that adds by name: Enter adds what is typed, clears the field and keeps its focus. */
export function useNameField({ onEnter, onNameChange, onPasteSeveral }: NameFieldOptions) {
  const input = useRef<HTMLInputElement>(null);
  const typed = () => input.current?.value.trim() ?? "";

  function clear() {
    if (input.current) input.current.value = "";
    input.current?.focus();
    onNameChange?.("");
  }

  function enter() {
    const name = typed();
    if (!name) return;
    onEnter(name);
    clear();
  }

  const field = {
    ref: input,
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      onNameChange?.(event.currentTarget.value.trim()),
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter" && !event.nativeEvent.isComposing) enter();
    },
    onPaste: (event: ClipboardEvent<HTMLInputElement>) => {
      const pasted = event.clipboardData.getData("text");
      if (!onPasteSeveral || namesIn(pasted).length < 2) return;
      event.preventDefault();
      onPasteSeveral(pasted.trim());
    },
  };
  return { typed, clear, enter, field };
}
