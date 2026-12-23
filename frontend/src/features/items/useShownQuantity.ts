import { useState } from "react";
import type { Item } from "./useItems";
import { useQuantity } from "./useQuantity";

interface Shown {
  // The quantity the server last said, so a newer answer replaces what was shown.
  from: number;
  quantity: number;
}

/** An item's quantity as last set on its row, and the way to change it, in any list. */
export function useShownQuantity(item: Item): [number, (quantity: number) => void] {
  const [shown, setShown] = useState<Shown>();
  const change = useQuantity(item, (quantity) => setShown({ from: item.quantity, quantity }));
  return [shown?.from === item.quantity ? shown.quantity : item.quantity, change];
}
