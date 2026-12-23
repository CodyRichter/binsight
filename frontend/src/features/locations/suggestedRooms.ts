import { childrenOf } from "./treeRows";
import type { Location } from "./useLocations";

const commonRooms = [
  "Garage",
  "Kitchen",
  "Living room",
  "Bedroom",
  "Bathroom",
  "Office",
  "Basement",
  "Attic",
  "Closet",
];

/** The common rooms the household's home does not have yet; none for any other site. */
export function suggestedRooms(locations: Location[], site: Location): string[] {
  if (childrenOf(locations, null)[0]?.id !== site.id) return [];
  const has = new Set(childrenOf(locations, site.id).map((room) => room.name.toLowerCase()));
  return commonRooms.filter((name) => !has.has(name.toLowerCase()));
}

/** Whether nothing is stored anywhere yet: at most some rooms, each of them empty. */
export function isNewHome(locations: Location[], home: Location): boolean {
  return locations.every(
    (location) =>
      location.item_count === 0 && (location.id === home.id || location.parent_id === home.id),
  );
}
