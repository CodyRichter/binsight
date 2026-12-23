import type { Location } from "@/features/locations";

const LABELS_TO_A_SHEET = 10;

/** How many sheets of paper this many labels take. */
export function sheetsFor(labels: number): number {
  return Math.ceil(labels / LABELS_TO_A_SHEET);
}

/**
 * The labels picked before anyone picks: the one whose Print was tapped, or else the bins and
 * boxes, which are what people label.
 */
export function firstPicked(listed: Location[], only: string | null): Set<string> {
  const picked = listed.filter(({ id, type }) =>
    only ? id === only : type === "bin" || type === "box",
  );
  return new Set(picked.map((location) => location.id));
}

/**
 * Where a location's own Print goes: its label sheet, or its parent's when nothing is inside it,
 * so its neighbors can fill the paper.
 */
export function ownLabelAddress(locations: Location[], code: string): string {
  const location = locations.find(({ id }) => id === code);
  const divided = locations.some(({ parent_id }) => parent_id === code);
  const sheetOf = divided ? code : (location?.parent_id ?? code);
  return `/locations/${sheetOf}/labels?only=${code}`;
}
