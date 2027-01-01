import { likelyDuplicate } from "./likelyDuplicate";
import { useLocationItems, type Destination, type Item } from "./useItems";

/** The item already in a location that the name being typed matches, if there is one. */
export function useDuplicate(home: Destination | null, typed: string): Item | undefined {
  const items = useLocationItems(home?.id ?? "", false, home !== null);
  return likelyDuplicate(typed, items.data ?? []);
}
