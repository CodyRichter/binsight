import { IconInbox } from "@tabler/icons-react";
import { useContext } from "react";
import { FrameAdditionsContext } from "@/components/frameAdditions";
import { LivesIn } from "@/components/LivesIn";
import { LocationIcon } from "@/components/LocationIcon";
import { isArchived } from "./newStatus";
import type { Item } from "./useItems";

function titleFor(item: Item): string {
  if (item.own_item_of) return "Is the location";
  if (isArchived(item)) return "Lived in";
  return item.status !== "in_place" && item.home_location_id ? "Goes back in" : "Lives in";
}

/** The path from the room down, or from the site when it has no room. */
function fromRoom(path: Item["path"]): Item["path"] {
  const room = path.findIndex((step) => step.type === "room");
  return room === -1 ? path : path.slice(room);
}

/** Where an item is kept: its home location, or the inbox until it has one. */
export function ItemHome({ item }: { item: Item }) {
  const { useKnownLocation } = useContext(FrameAdditionsContext);
  const location = useKnownLocation(item.home_location_id);
  const path = fromRoom(item.path);
  const home = path.at(-1);
  const around = path.slice(0, -1);
  const outermost = around.at(0);
  const outermostLocation = useKnownLocation(outermost?.id ?? null);
  if (!home) {
    return (
      <LivesIn
        title={titleFor(item)}
        name="Inbox"
        to="/inbox"
        above={[]}
        icon={<IconInbox aria-hidden size={32} />}
      />
    );
  }
  return (
    <LivesIn
      title={titleFor(item)}
      name={home.name}
      to={`/locations/${home.id}`}
      above={around.map((step) => step.name)}
      aboveIcon={
        outermost && <LocationIcon type={outermost.type} icon={outermostLocation?.icon} size={16} />
      }
      photo={location?.picture ?? undefined}
      icon={<LocationIcon type={home.type} icon={location?.icon} size={32} />}
    />
  );
}
