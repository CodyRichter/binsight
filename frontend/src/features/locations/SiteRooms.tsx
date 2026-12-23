import { countWords } from "@/components/countWords";
import { Section } from "@/components/Section";
import { RoomTiles } from "./RoomTiles";
import { childrenOf } from "./treeRows";
import type { Location } from "./useLocations";

interface SiteRoomsProps {
  site: Location;
  locations: Location[];
  /** Under a title of its own, so its rooms are one level down. */
  nested?: boolean;
}

/** A site's rooms: each with things standing in it as a section, then the rest as tiles together. */
export function SiteRooms({ site, locations, nested }: SiteRoomsProps) {
  const rooms = childrenOf(locations, site.id).map((room) => ({
    room,
    inside: childrenOf(locations, room.id),
  }));
  const furnished = rooms.filter(({ inside }) => inside.length > 0);
  const plain = rooms.filter(({ inside }) => inside.length === 0).map(({ room }) => room);
  return (
    <>
      {furnished.map(({ room, inside }) => (
        <Section
          key={room.id}
          title={room.name}
          to={`/locations/${room.id}`}
          nested={nested}
          count={countWords(room.item_count, "item")}
        >
          <RoomTiles room={room} locations={inside} />
        </Section>
      ))}
      {(plain.length > 0 || site.direct_item_count > 0) && (
        <RoomTiles room={site} locations={plain} />
      )}
    </>
  );
}
