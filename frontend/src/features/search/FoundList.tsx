import { ListSection } from "@/components/ListSection";
import type { ItemSelection } from "@/features/items";
import { SearchResult } from "./SearchResult";
import type { SearchResult as Result } from "./useSearch";

interface FoundListProps {
  found: Result[];
  selection: ItemSelection;
}

function resultKey(result: Result): string {
  return result.kind === "item" ? `item-${result.item.id}` : `location-${result.location.id}`;
}

/** What a search found, items and locations in one list. */
export function FoundList({ found, selection }: FoundListProps) {
  return (
    <ListSection>
      {found.map((result) => (
        <SearchResult key={resultKey(result)} result={result} selection={selection} />
      ))}
    </ListSection>
  );
}
