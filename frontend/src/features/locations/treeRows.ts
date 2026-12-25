import type { Item } from "@/features/items";
import type { Location } from "./useLocations";

export interface LocationTreeRow {
  kind: "location";
  location: Location;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  /** Whether the items it lists have been read. */
  itemsRead: boolean;
  /** What is listed under it while it is open. */
  inside: TreeRow[];
}

export interface ItemTreeRow {
  kind: "item";
  item: Item;
  depth: number;
}

export type TreeRow = LocationTreeRow | ItemTreeRow;

/** The locations directly inside a parent, or the sites when there is none. */
export function childrenOf(locations: Location[], parentId: string | null): Location[] {
  return locations.filter((location) => location.parent_id === parentId);
}

/** Everything inside a location, or in the whole home when given none, in tree order. */
export function locationsInside(locations: Location[], parentId: string | null): Location[] {
  return childrenOf(locations, parentId).flatMap((location) => [
    location,
    ...locationsInside(locations, location.id),
  ]);
}

/**
 * The rows a tree shows: the sites, and inside each open location the locations it holds,
 * then, when the tree lists items, the items kept there.
 */
export function treeRows(
  locations: Location[],
  open: Set<string>,
  itemsIn?: Map<string, Item[]>,
): LocationTreeRow[] {
  const rowsUnder = (parentId: string | null, depth: number): LocationTreeRow[] =>
    childrenOf(locations, parentId).map((location) => {
      const hasChildren =
        locations.some((other) => other.parent_id === location.id) ||
        (itemsIn !== undefined && location.direct_item_count > 0);
      const expanded = hasChildren && open.has(location.id);
      const items = (itemsIn?.get(location.id) ?? []).map((item): TreeRow => ({
        kind: "item",
        item,
        depth: depth + 1,
      }));
      const inside = expanded ? [...rowsUnder(location.id, depth + 1), ...items] : [];
      const itemsRead =
        itemsIn === undefined || location.direct_item_count === 0 || itemsIn.has(location.id);
      return { kind: "location", location, depth, hasChildren, expanded, itemsRead, inside };
    });
  return rowsUnder(null, 0);
}

/** The open locations whose own items a tree lists. */
export function openWithItems(locations: Location[], open: Set<string>): string[] {
  return locations
    .filter((location) => open.has(location.id) && location.direct_item_count > 0)
    .map((location) => location.id);
}

/** Whether any location has another beside it, so their order can be changed. */
export function canBeReordered(locations: Location[]): boolean {
  return new Set(locations.map((location) => location.parent_id)).size < locations.length;
}

/** The locations above one, from its parent up to its site. */
export function ancestorIds(locations: Location[], id: string): string[] {
  const byId = new Map(locations.map((location) => [location.id, location]));
  const ids: string[] = [];
  for (let parent = byId.get(id)?.parent_id; parent; parent = byId.get(parent)?.parent_id) {
    ids.push(parent);
  }
  return ids;
}
