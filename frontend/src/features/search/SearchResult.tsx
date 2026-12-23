import { LocationRow } from "@/components/LocationRow";
import { ItemListRow, type ItemSelection } from "@/features/items";
import type { SearchResult as Result } from "./useSearch";

interface SearchResultProps {
  result: Result;
  selection: ItemSelection;
}

/** One thing a search found: an item with its path, or a location in a flat list. */
export function SearchResult({ result, selection }: SearchResultProps) {
  if (result.kind === "item") {
    const { item } = result;
    return (
      <ItemListRow item={item} showPath marks={result.marks} select={selection.select?.(item)} />
    );
  }
  const { location } = result;
  return (
    <LocationRow
      name={location.name}
      locationType={location.type}
      locationIcon={location.icon}
      code={location.id}
      itemCount={location.item_count}
      to={`/locations/${location.id}`}
      marks={result.marks}
      alongItems
    />
  );
}
