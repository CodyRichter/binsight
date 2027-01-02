import { ListSection } from "@/components/ListSection";
import { TileSection } from "@/components/TileSection";
import { SelectButton, type ItemSelection } from "@/features/items";
import { useLastDestination } from "@/features/locations";
import { UnnamedTile } from "./UnnamedTile";
import { UnplacedRow } from "./UnplacedRow";
import type { ViewItem } from "./useViews";

interface NeedsDetailsProps {
  /** Those with no name first, as the view lists them. */
  items: ViewItem[];
  /** Whether there are more to read, so the last section's count is not known yet. */
  more: boolean;
  selection: ItemSelection;
}

/** What each item lacks, given where it stands: a name under its photo, then a location. */
export function NeedsDetails({ items, more, selection }: NeedsDetailsProps) {
  const lastPlace = useLastDestination();
  const unnamed = items.filter((item) => item.name === null);
  const unplaced = items.filter((item) => item.name !== null);
  return (
    <>
      {unnamed.length > 0 && (
        <TileSection
          title="No name"
          count={more && unplaced.length === 0 ? undefined : unnamed.length}
          controls={<SelectButton hasItems selection={selection} />}
        >
          {unnamed.map((item) => (
            <UnnamedTile key={item.id} item={item} select={selection.select?.(item)} />
          ))}
        </TileSection>
      )}
      {unplaced.length > 0 && (
        <ListSection title="No location" count={more ? undefined : unplaced.length} columns>
          {unplaced.map((item) => (
            <UnplacedRow
              key={item.id}
              item={item}
              lastPlace={lastPlace}
              select={selection.select?.(item)}
            />
          ))}
        </ListSection>
      )}
    </>
  );
}
