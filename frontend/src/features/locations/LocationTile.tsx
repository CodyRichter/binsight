import { countWords } from "@/components/countWords";
import { LocationIcon } from "@/components/LocationIcon";
import { PhotoTile } from "@/components/PhotoTile";
import type { Location } from "./useLocations";

interface LocationTileProps {
  location: Location;
  /** On the home page, where someone holding a labeled bin looks for its code. */
  coded?: boolean;
}

/** A location by its photo and what is in it. */
export function LocationTile({ location, coded }: LocationTileProps) {
  return (
    <PhotoTile
      name={location.name}
      to={`/locations/${location.id}`}
      photoUrls={location.tile_photo_urls}
      icon={<LocationIcon type={location.type} icon={location.icon} size={32} />}
      code={coded ? location.id : undefined}
    >
      <span>{countWords(location.item_count, "item")}</span>
    </PhotoTile>
  );
}
