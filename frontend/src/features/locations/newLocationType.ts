import type { LocationType } from "@/components/locationIcons";
import type { Location } from "./useLocations";

/** The types offered for a location inside a room or deeper, the usual one first. */
export const insideTypes: LocationType[] = ["bin", "shelf", "furniture", "drawer", "box"];

const typeWords: [RegExp, LocationType][] = [
  [/^(bin|tote|tub)s?$/, "bin"],
  [/(shelf|shelves|shelving)$|^racks?$/, "shelf"],
  [/^drawers?$/, "drawer"],
  [/box(es)?$/, "box"],
  [/^(cabinet|cupboard|dresser|desk|wardrobe|bookcase|table|bench)s?$/, "furniture"],
];

/** The last word that names a type decides, as "Desk drawer" is a drawer. */
function typeNamed(name: string): LocationType | undefined {
  const words = name.toLowerCase().split(/[^a-z]+/);
  return words
    .reverse()
    .map((word) => typeWords.find(([named]) => named.test(word))?.[1])
    .find((type) => type !== undefined);
}

/** The type a new location starts with, which its own page can change. */
export function newLocationType(parent: Location | undefined, name: string): LocationType {
  if (!parent) return "site";
  return parent.type === "site" ? "room" : (typeNamed(name) ?? "bin");
}

/** Whether a location is mostly divided into others, as a room is, not filled with items. */
export function isDivided(type: LocationType): boolean {
  return ["site", "room", "furniture", "shelf"].includes(type);
}
