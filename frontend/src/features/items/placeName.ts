import type { Destination } from "./useItems";

/** What a toast calls a destination: "Cables" or "Garage". */
export function placeName(home: Destination): string {
  return home.name;
}

/** Where a toast says a new item went; nothing when it has no location yet. */
export function addedTo(home: Destination | null): string {
  return home ? ` to ${placeName(home)}` : "";
}

/** What an item is called where its name would show; a photo stands in until it is named. */
export function itemName(name: string | null): string {
  return name ?? "Unnamed";
}

export function itemCount(count: number): string {
  return count === 1 ? "1 item" : `${count} items`;
}
