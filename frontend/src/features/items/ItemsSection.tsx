import { ListSection } from "@/components/ListSection";
import { ItemListRow } from "./ItemListRow";
import type { RowSelect } from "./useItemSelection";
import type { Item } from "./useItems";

interface ItemsSectionProps {
  items: Item[];
  showPath: boolean;
  select?: (item: Item) => RowSelect;
}

export function ItemsSection({ items, showPath, select }: ItemsSectionProps) {
  if (items.length === 0) return null;
  return (
    <ListSection title="Items" count={items.length}>
      {items.map((item) => (
        <ItemListRow key={item.id} item={item} showPath={showPath} select={select?.(item)} />
      ))}
    </ListSection>
  );
}
