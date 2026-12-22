import { Button } from "@mantine/core";
import { ButtonRow } from "@/components/ButtonRow";
import type { DetailField } from "./detailFields";
import { ItemCategory } from "./ItemCategory";
import { ItemTagAdder } from "./ItemTagAdder";
import type { Item } from "./useItems";

interface AddDetailProps {
  item: Item;
  /** The details with no value yet. */
  empty: DetailField[];
  onPick: (detail: DetailField) => void;
}

/** What can still be said of an item, each as a button. */
export function AddDetail({ item, empty, onPick }: AddDetailProps) {
  return (
    <ButtonRow slim>
      {!item.category && !item.own_item_of && (
        <ItemCategory item={item} button={(ask) => <Button onClick={ask}>Category</Button>} />
      )}
      {item.tags.length === 0 && (
        <ItemTagAdder item={item} button={(ask) => <Button onClick={ask}>Tag</Button>} />
      )}
      {empty.map((detail) => (
        <Button key={detail.field} onClick={() => onPick(detail)}>
          {detail.name}
        </Button>
      ))}
    </ButtonRow>
  );
}
