import { countWords } from "@/components/countWords";
import { LocationIcon } from "@/components/LocationIcon";
import { PhotoTile } from "@/components/PhotoTile";
import { TileGrid } from "@/components/TileGrid";
import { LocationTile } from "./LocationTile";
import type { Location } from "./useLocations";

interface RoomTilesProps {
  /** The room, or the site, that the tiles are in. */
  room: Location;
  locations: Location[];
}

/** The home page's tiles for one room: what stands in it, then a tile for what lies loose there. */
export function RoomTiles({ room, locations }: RoomTilesProps) {
  return (
    <TileGrid large>
      {locations.map((each) => (
        <LocationTile key={each.id} location={each} coded />
      ))}
      {room.direct_item_count > 0 && (
        <PhotoTile
          name={`In the ${room.type}`}
          to={`/locations/${room.id}`}
          photoUrls={room.direct_photo_urls}
          icon={<LocationIcon type={room.type} icon={room.icon} size={32} />}
        >
          <span>{countWords(room.direct_item_count, "item")}</span>
        </PhotoTile>
      )}
    </TileGrid>
  );
}
