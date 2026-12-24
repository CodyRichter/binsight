import { useState } from "react";
import { countWords } from "@/components/countWords";
import { useLocationItems } from "@/features/items";
import type { Location } from "./useLocations";

function insideWords(location: Location, locationCount: number, itemCount: number): string {
  if (locationCount === 0 && itemCount === 0) return `This ${location.type} is empty`;
  const words = [];
  if (locationCount > 0) words.push(countWords(locationCount, "location"));
  if (itemCount > 0) words.push(countWords(itemCount, "item"));
  return words.join(", ");
}

export type InsideScope = "here" | "everything";

/** What a location holds: directly in it, or in everything inside it. */
export function useInside(location: Location, children: Location[]) {
  const [scope, setScope] = useState<InsideScope>("here");
  const items = useLocationItems(location.id, scope === "everything");
  const locations = scope === "everything" ? [] : children;
  const found = items.data?.length;
  return {
    scope,
    setScope,
    items,
    locations,
    count: found === undefined ? undefined : locations.length + found,
    words: found === undefined ? undefined : insideWords(location, locations.length, found),
  };
}
