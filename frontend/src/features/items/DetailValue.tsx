import { EditableText } from "@/components/EditableText";
import { briefValue, changeFor, shownValue, typedValue, type DetailField } from "./detailFields";
import { useDetailChange } from "./useDetailChange";
import type { Item } from "./useItems";

const inputKinds = {
  text: {},
  multiline: { multiline: true },
  url: { type: "url" },
  date: { type: "date" },
  price: { inputMode: "decimal" },
} as const;

interface DetailValueProps {
  item: Item;
  detail: DetailField;
  /** On one narrow line, where a web address reads as its site. */
  brief?: boolean;
  /** Just picked from "Add detail", so it opens being edited. */
  added: boolean;
  /** Told when editing ends with nothing typed, and whether there was a value before. */
  onLeftEmpty: (hadValue: boolean) => void;
}

/** One detail's value, edited where it stands. */
export function DetailValue({ item, detail, brief, added, onLeftEmpty }: DetailValueProps) {
  const change = useDetailChange(item);
  const save = (typed: string) => {
    // What isn't a price is not saved, so the field goes back to the price it had.
    const changes = changeFor(detail, typed);
    if (changes) change(changes, `Changed ${detail.name.toLowerCase()}`);
  };
  const leave = (typed: string) => {
    if (!typed) onLeftEmpty(typedValue(item, detail) !== "");
  };
  return (
    <EditableText
      value={typedValue(item, detail)}
      display={brief ? briefValue(item, detail) : shownValue(item, detail)}
      label={detail.name}
      invitation="Add"
      onSave={save}
      startEditing={added}
      onLeave={leave}
      {...inputKinds[detail.kind]}
    />
  );
}
