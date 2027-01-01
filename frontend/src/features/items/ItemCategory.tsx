import { useState, type ReactElement } from "react";
import { CategoryWord } from "@/components/CategoryWord";
import { CategoryQuestion } from "./CategoryQuestion";
import { useDetailChange } from "./useDetailChange";
import type { Item } from "./useItems";

interface ItemCategoryProps {
  item: Item;
  /** The button that asks, in place of the category itself. */
  button?: (ask: () => void) => ReactElement;
}

/** An item's category, changed by tapping it. */
export function ItemCategory({ item, button }: ItemCategoryProps) {
  const change = useDetailChange(item);
  const [asking, setAsking] = useState(false);
  const ask = () => setAsking(true);
  return (
    <CategoryQuestion
      target={button ? button(ask) : <CategoryWord category={item.category ?? ""} onChange={ask} />}
      opened={asking}
      current={item.category}
      onPick={(category) =>
        change({ category }, category ? `Category set to ${category}` : "Removed category")
      }
      onClose={() => setAsking(false)}
    />
  );
}
