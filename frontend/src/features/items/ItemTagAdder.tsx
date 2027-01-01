import { useState, type ReactElement } from "react";
import { TagQuestion } from "./TagQuestion";
import { useDetailChange } from "./useDetailChange";
import type { Item } from "./useItems";

interface ItemTagAdderProps {
  item: Item;
  button: (ask: () => void) => ReactElement;
}

/** The button that adds a tag to an item, and what it asks. */
export function ItemTagAdder({ item, button }: ItemTagAdderProps) {
  const change = useDetailChange(item);
  const [asking, setAsking] = useState(false);
  return (
    <TagQuestion
      target={button(() => setAsking(true))}
      opened={asking}
      current={item.tags}
      onAdd={(tag) => change({ tags: [...item.tags, tag].sort() }, `Tagged ${tag}`)}
      onClose={() => setAsking(false)}
    />
  );
}
