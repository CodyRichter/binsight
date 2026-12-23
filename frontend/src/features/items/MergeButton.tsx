import { Button } from "@mantine/core";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { MergeSheet } from "./MergeSheet";
import type { Item } from "./useItems";

/** Merges a row's item into another of its name, staying on the list. */
export function MergeButton({ item }: { item: Item }) {
  const [asking, setAsking] = useState(false);
  return (
    <ButtonRow slim>
      <Button onClick={() => setAsking(true)}>Merge</Button>
      <MergeSheet
        opened={asking}
        item={item}
        startWith={item.name ?? ""}
        stay
        onClose={() => setAsking(false)}
      />
    </ButtonRow>
  );
}
