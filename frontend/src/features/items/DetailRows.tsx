import { Button, Menu } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { EditableText } from "@/components/EditableText";
import { ValueRow } from "@/components/ValueRow";
import { changeFor, shownValue, typedValue, type DetailField } from "./detailFields";
import { useDetailChange } from "./useDetailChange";
import type { Item } from "./useItems";

const inputKinds = {
  text: {},
  multiline: { multiline: true },
  url: { type: "url" },
  date: { type: "date" },
  price: { inputMode: "decimal" },
} as const;

interface DetailRowProps {
  item: Item;
  detail: DetailField;
  invitation?: string;
  /** Just picked from "Add detail", so it opens being edited. */
  added?: boolean;
  /** Told when editing ends with nothing typed, and whether there was a value before. */
  onLeftEmpty?: (hadValue: boolean) => void;
}

export function DetailRow({ item, detail, invitation, added, onLeftEmpty }: DetailRowProps) {
  const change = useDetailChange(item);
  const save = (typed: string) => {
    // What isn't a price is not saved, so the field goes back to the price it had.
    const changes = changeFor(detail, typed);
    if (changes) change(changes, `Changed ${detail.name.toLowerCase()}`);
  };
  const leave = (typed: string) => {
    if (!typed) onLeftEmpty?.(typedValue(item, detail) !== "");
  };
  return (
    <ValueRow beside name={detail.name}>
      <EditableText
        value={typedValue(item, detail)}
        display={shownValue(item, detail)}
        label={detail.name}
        invitation={invitation}
        onSave={save}
        startEditing={added}
        onLeave={leave}
        {...inputKinds[detail.kind]}
      />
    </ValueRow>
  );
}

interface AddDetailProps {
  empty: DetailField[];
  onPick: (detail: DetailField) => void;
}

/** The quiet button ending Details, offering each detail the item has no value for. */
export function AddDetail({ empty, onPick }: AddDetailProps) {
  return (
    // The picked detail's field takes focus; handing it back to the button would close that field.
    <Menu position="bottom-start" returnFocus={false}>
      <Menu.Target>
        <Button variant="quiet" leftSection={<IconPlus aria-hidden size={20} />}>
          Add detail
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {empty.map((detail) => (
          <Menu.Item key={detail.field} onClick={() => onPick(detail)}>
            {detail.name}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
