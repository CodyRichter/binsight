import type { components } from "@/types/api.generated";

/** A photo's address, and the few blurred pixels that stand in for it until it is read. */
export type PhotoSource = components["schemas"]["Photo"];

/** The widths photos are served in, in pixels: for a row, a tile and a page. */
export const photoWidths = { row: 160, tile: 640, page: 1280 } as const;

export type PhotoSize = keyof typeof photoWidths;

/** Where a stored photo is served from at the size it is shown. */
export function photoAddress(photoUrl: string, size: PhotoSize): string {
  // A photo just taken shows from the device's own copy until it is stored.
  if (!photoUrl.startsWith("/api/")) return photoUrl;
  return `${photoUrl}?width=${photoWidths[size]}`;
}
