import { useState } from "react";
import { TileGrid } from "@/components/TileGrid";
import { ItemTile, type Item, type ItemSelection } from "@/features/items";
import { LocationTile } from "./LocationTile";
import type { Location } from "./useLocations";

interface InsideTilesProps {
  location: Location;
  locations: Location[];
  items: Item[];
  select: ItemSelection["select"];
}

/** What was added since the page opened comes first, the newest first, near the row that added it. */
function useNewestFirst<Thing extends { id: string }>(things: Thing[]): Thing[] {
  const [before] = useState(() => new Set(things.map((thing) => thing.id)));
  const added = things.filter((thing) => !before.has(thing.id));
  return [...added.reverse(), ...things.filter((thing) => before.has(thing.id))];
}

/** Where an item is within a location, the nearest first. */
function whereInside(item: Item, location: Location): string {
  const below = item.path.slice(item.path.findIndex((step) => step.id === location.id) + 1);
  return below
    .map((step) => step.name)
    .reverse()
    .join(", ");
}

/** The tiles of a location's page: the locations in it, then the items. */
export function InsideTiles({ location, locations, items, select }: InsideTilesProps) {
  const shownLocations = useNewestFirst(locations);
  const shownItems = useNewestFirst(items);
  return (
    <TileGrid>
      {shownLocations.map((each) => (
        <LocationTile key={each.id} location={each} />
      ))}
      {shownItems.map((item) => (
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
