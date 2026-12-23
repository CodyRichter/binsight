import { useState } from "react";
import { TileGrid } from "@/components/TileGrid";
import { ItemAddTile, ItemTile, type Item, type ItemSelection } from "@/features/items";
import { useAccess } from "@/lib/api/useAccess";
import { LocationTile } from "./LocationTile";
import { useRefreshLocationTree, type Location } from "./useLocations";

interface InsideTilesProps {
  location: Location;
  locations: Location[];
  items: Item[];
  select: ItemSelection["select"];
}

/** Items added since the page opened come first, the newest first, beside the tile that added them. */
function useNewestFirst(items: Item[]): Item[] {
  const [before] = useState(() => new Set(items.map((item) => item.id)));
  const added = items.filter((item) => !before.has(item.id));
  return [...added.reverse(), ...items.filter((item) => before.has(item.id))];
}

/** Where an item is within a location, the nearest first, as Lives in reads. */
function whereInside(item: Item, location: Location): string {
  const below = item.path.slice(item.path.findIndex((step) => step.id === location.id) + 1);
  return below
    .map((step) => step.name)
    .reverse()
    .join(", ");
}

/** The tiles of a location's page: adding, then the locations in it, then the items. */
export function InsideTiles({ location, locations, items, select }: InsideTilesProps) {
  const { canEdit } = useAccess();
  const refreshTree = useRefreshLocationTree();
  const shown = useNewestFirst(items);
  return (
    <TileGrid>
      {canEdit && <ItemAddTile home={location} onSettled={refreshTree} />}
      {locations.map((each) => (
        <LocationTile key={each.id} location={each} />
      ))}
      {shown.map((item) => (
        <ItemTile
          key={item.id}
          item={item}
          where={whereInside(item, location)}
          select={select?.(item)}
        />
      ))}
    </TileGrid>
  );
}
