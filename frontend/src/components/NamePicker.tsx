import { Combobox, useCombobox } from "@mantine/core";
import { createContext, useEffect, useState, type ReactNode } from "react";

interface NamePickerProps {
  /** What is typed in its `PickerField`. */
  query: string;
  opened: boolean;
  /** Marks the first name that matches what is typed, so Enter picks it. */
  marksFirst?: boolean;
  /** A question holding a `PickerField`, with its rows. */
  children: ReactNode;
}

/** Inside one, where its list gives its id; null where rows are buttons of their own. */
export const NamePickerContext = createContext<((listId: string | null) => void) | null>(null);

/** Ties a search field to the names under it: Up and Down mark a name, and Enter picks it. */
export function NamePicker({ query, opened, marksFirst, children }: NamePickerProps) {
  const [listId, setListId] = useState<string | null>(null);
  const store = useCombobox({ opened });
  const { resetSelectedOption, getSelectedOptionIndex, selectFirstOption } = store;
  useEffect(resetSelectedOption, [resetSelectedOption, query, opened]);
  // After every render, since the names can arrive after the query was typed.
  useEffect(() => {
    if (marksFirst && query && getSelectedOptionIndex() === -1) selectFirstOption();
  });
  return (
    <NamePickerContext value={setListId}>
      {/* Mantine keeps the list's id out of state, so the field would not name its list at first. */}
      <Combobox store={{ ...store, listId }}>{children}</Combobox>
    </NamePickerContext>
  );
}
