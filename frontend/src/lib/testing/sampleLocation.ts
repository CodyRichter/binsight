import type { components } from "@/types/api.generated";

type Location = components["schemas"]["Location"];

/** An empty site named after its identifier, changed by what a test says about it. */
export function sampleLocation(changes: Partial<Location> & { id: string }): Location {
  return {
    name: changes.id,
    type: "site",
    parent_id: null,
    summary: null,
    icon: null,
    own_item_id: null,
    path: [],
    direct_item_count: 0,
    item_count: 0,
    photo_url: null,
    picture_url: null,
    tile_photo_urls: [],
    direct_photo_urls: [],
    deleted_at: null,
    ...changes,
  };
}
