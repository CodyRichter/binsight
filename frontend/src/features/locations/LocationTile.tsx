import { countWords } from "@/components/countWords";
import { LocationIcon } from "@/components/LocationIcon";
import { PhotoTile } from "@/components/PhotoTile";
import type { Location } from "./useLocations";

/** A location by its photo and what is in it. */
export function LocationTile({ location }: { location: Location }) {
  return (
    <PhotoTile
      name={location.name}
      to={`/locations/${location.id}`}
      photoUrls={location.tile_photo_urls}
      icon={<LocationIcon type={location.type} icon={location.icon} size={32} />}
    >
      <span>{countWords(location.item_count, "item")}</span>
    </PhotoTile>
  );
}
